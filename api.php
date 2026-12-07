<?php
/**
 * Teclagol · guardado en el servidor y panel para padres.
 *
 * Una «familia» tiene un código (lo usan los niños en cada equipo para cargar y guardar su progreso)
 * y una contraseña (solo para el panel de padres y para borrar). Los datos son el nombre de pila del
 * jugador y su estadística de tecleo: nada más.
 *
 * La base SQLite vive FUERA del docroot, en ~/teclagol-datos (la crea este fichero la primera vez).
 * Todas las peticiones son POST con JSON: {"accion": "...", ...}.
 */
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

const MAX_PERFIL = 300000;      // bytes del JSON de un jugador
const MAX_JUGADORES = 12;
const ALFABETO = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';   // sin 0/O, 1/I/L

function fin(array $datos, int $http = 200): void
{
    http_response_code($http);
    echo json_encode($datos, JSON_UNESCAPED_UNICODE);
    exit;
}

function fallo(string $mensaje, int $http = 400): void
{
    fin(['ok' => false, 'error' => $mensaje], $http);
}

function base(): PDO
{
    $dir = dirname(__DIR__, 2) . '/teclagol-datos';
    if (!is_dir($dir) && !mkdir($dir, 0700, true)) {
        fallo('No se puede guardar ahora mismo', 500);
    }
    $db = new PDO('sqlite:' . $dir . '/teclagol.sqlite');
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $db->exec('PRAGMA journal_mode = WAL');
    $db->exec('PRAGMA busy_timeout = 4000');
    $db->exec('CREATE TABLE IF NOT EXISTS familia (
        codigo TEXT PRIMARY KEY, nombre TEXT NOT NULL, clave TEXT NOT NULL, creada INTEGER NOT NULL)');
    $db->exec('CREATE TABLE IF NOT EXISTS jugador (
        codigo TEXT NOT NULL, id TEXT NOT NULL, modificado INTEGER NOT NULL, datos TEXT NOT NULL,
        PRIMARY KEY (codigo, id))');
    $db->exec('CREATE TABLE IF NOT EXISTS intento (ip TEXT NOT NULL, tipo TEXT NOT NULL, t INTEGER NOT NULL)');
    $db->exec('CREATE INDEX IF NOT EXISTS intento_ip ON intento (ip, tipo, t)');
    @chmod($dir . '/teclagol.sqlite', 0600);
    return $db;
}

/** Freno a quien prueba códigos o contraseñas: N fallos por IP en la ventana y se bloquea. */
function frenar(PDO $db, string $tipo, int $max, int $ventana): void
{
    $ip = $_SERVER['REMOTE_ADDR'] ?? '?';
    $db->prepare('DELETE FROM intento WHERE t < ?')->execute([time() - 86400]);
    $s = $db->prepare('SELECT COUNT(*) FROM intento WHERE ip = ? AND tipo = ? AND t > ?');
    $s->execute([$ip, $tipo, time() - $ventana]);
    if ((int) $s->fetchColumn() >= $max) {
        fallo('Demasiados intentos. Espera un rato y vuelve a probar.', 429);
    }
}

function apuntar(PDO $db, string $tipo): void
{
    $db->prepare('INSERT INTO intento (ip, tipo, t) VALUES (?, ?, ?)')->execute([$_SERVER['REMOTE_ADDR'] ?? '?', $tipo, time()]);
}

function codigo_limpio($c): string
{
    $c = strtoupper(preg_replace('/[^A-Za-z0-9]/', '', (string) $c));
    return strlen($c) === 8 ? substr($c, 0, 4) . '-' . substr($c, 4) : '';
}

function familia(PDO $db, $codigo): array
{
    $codigo = codigo_limpio($codigo);
    frenar($db, 'codigo', 12, 600);
    $s = $db->prepare('SELECT codigo, nombre, clave FROM familia WHERE codigo = ?');
    $s->execute([$codigo]);
    $f = $codigo !== '' ? $s->fetch(PDO::FETCH_ASSOC) : false;
    if (!$f) {
        apuntar($db, 'codigo');
        fallo('Ese código de familia no existe. Revisa las letras y los números.', 404);
    }
    return $f;
}

function padres(PDO $db, array $f, $clave): void
{
    frenar($db, 'clave', 8, 900);
    if (!is_string($clave) || !password_verify($clave, $f['clave'])) {
        apuntar($db, 'clave');
        fallo('La contraseña no es correcta.', 403);
    }
}

function jugadores(PDO $db, string $codigo): array
{
    $s = $db->prepare('SELECT datos FROM jugador WHERE codigo = ? ORDER BY id');
    $s->execute([$codigo]);
    // Sin el modo «array»: así un mapa vacío sigue siendo {} y no vuelve al juego convertido en []
    return array_values(array_filter(array_map(fn ($d) => json_decode($d), $s->fetchAll(PDO::FETCH_COLUMN))));
}

/**
 * Reconstruye el jugador campo a campo con su tipo. Lo que no encaja en el esquema no se guarda:
 * el juego y el panel pintan estos datos, así que aquí no puede entrar HTML ni un tipo inesperado.
 */
function limpiar_perfil(array $p): array
{
    $ent = fn ($x, int $min = 0, int $max = 100000000) => max($min, min($max, (int) (is_numeric($x) ? $x : 0)));
    $ident = fn ($x, string $def) => is_string($x) && preg_match('/^[a-z0-9]{1,20}$/', $x) ? $x : $def;
    $fecha = fn ($x) => is_string($x) && preg_match('/^\d{4}-\d{2}-\d{2}$/', $x) ? $x : '';
    $texto = fn ($x, int $n) => mb_substr(trim(str_replace(['<', '>', '&', '"', "'", '`'], '', is_string($x) ? $x : '')), 0, $n);
    $mapa = fn ($x) => is_array($x) ? $x : [];

    $teclas = [];
    foreach (array_slice($mapa($p['teclas'] ?? null), 0, 80, true) as $k => $s) {
        $k = (string) $k;
        if (mb_strlen($k) === 1 && !in_array($k, ['<', '>', '&', '"', "'", '`'], true) && is_array($s)) {
            $teclas[$k] = ['p' => max(0.0, min(1.0, (float) ($s['p'] ?? 0))), 't' => max(0.0, min(10000.0, (float) ($s['t'] ?? 900))), 'n' => $ent($s['n'] ?? 0)];
        }
    }
    $misiones = $derrotas = [];
    foreach (['misiones' => 3, 'derrotas' => 100000] as $campo => $tope) {
        foreach (array_slice($mapa($p[$campo] ?? null), 0, 100, true) as $k => $v) {
            if (preg_match('/^m\d{1,2}\.\d$/', (string) $k)) {
                ${$campo}[(string) $k] = $ent($v, 0, $tope);
            }
        }
    }
    $cromos = [];
    foreach (array_slice($mapa($p['cromos'] ?? null), 0, 60, true) as $k => $v) {
        if (preg_match('/^[a-zñ]$/u', (string) $k)) {
            $cromos[(string) $k] = 1;
        }
    }
    $trofeos = [];
    foreach (array_slice($mapa($p['trofeos'] ?? null), 0, 60, true) as $k => $v) {
        if (preg_match('/^[a-z0-9]{1,12}$/', (string) $k)) {
            $trofeos[(string) $k] = $fecha($v);
        }
    }
    $academia = [];
    foreach (array_slice($mapa($p['academia'] ?? null), 0, 40, true) as $k => $v) {
        if (preg_match('/^[a-z0-9]{1,12}$/', (string) $k)) {
            $academia[(string) $k] = $ent($v, 0, 3);
        }
    }
    $arcade = [];
    foreach (array_slice($mapa($p['arcade'] ?? null), 0, 20, true) as $k => $v) {
        if (preg_match('/^[a-z0-9]{1,12}$/', (string) $k)) {
            $arcade[(string) $k] = $ent($v, 0, 10000000);
        }
    }
    $ah = $p['arcadeHoy'] ?? null;
    $arcadeHoy = is_array($ah) ? ['dia' => $fecha($ah['dia'] ?? ''), 'm' => $ent($ah['m'] ?? 0, 0, 1000)] : null;
    $historial = [];
    foreach (array_slice(array_values($mapa($p['historial'] ?? null)), -30) as $h) {
        if (is_array($h)) {
            $historial[] = ['f' => $fecha($h['f'] ?? ''), 'ppm' => $ent($h['ppm'] ?? 0, 0, 2000), 'prec' => $ent($h['prec'] ?? 0, 0, 100)];
        }
    }
    $dias = [];
    foreach (array_slice($mapa($p['dias'] ?? null), -90, null, true) as $k => $d) {
        if ($fecha((string) $k) !== '' && is_array($d)) {
            $dias[(string) $k] = ['s' => $ent($d['s'] ?? 0, 0, 86400), 'c' => $ent($d['c'] ?? 0), 'm' => $ent($d['m'] ?? 0, 0, 1000)];
        }
    }
    $lista = fn ($x, string $patron, int $max) => array_values(array_filter(array_slice(array_values($mapa($x)), 0, $max),
        fn ($v) => is_string($v) && preg_match($patron, $v)));
    $d = $p['diaria'] ?? null;
    $diaria = is_array($d) ? ['tipo' => $ident($d['tipo'] ?? '', 'misiones'), 'meta' => $ent($d['meta'] ?? 1, 1, 100000), 'texto' => $texto($d['texto'] ?? '', 60),
        'dia' => $fecha($d['dia'] ?? ''), 'prog' => $ent($d['prog'] ?? 0), 'hecha' => !empty($d['hecha'])] : null;
    $dp = $p['diploma'] ?? null;
    $diploma = is_array($dp) ? ['fecha' => $fecha($dp['fecha'] ?? ''), 'ppm' => $ent($dp['ppm'] ?? 0, 0, 2000), 'prec' => $ent($dp['prec'] ?? 0, 0, 100)] : null;

    return [
        'id' => (string) $p['id'], 'nombre' => $texto($p['nombre'] ?? '', 18) ?: 'Jugador',
        'modo' => $ident($p['modo'] ?? '', 'normal'), 'camiseta' => $ident($p['camiseta'] ?? '', 'verde'),
        'balon' => $ident($p['balon'] ?? '', 'clasico'), 'estadio' => $ident($p['estadio'] ?? '', 'cesped'),
        'tema' => $ident($p['tema'] ?? '', 'futbol'), 'look' => $ident($p['look'] ?? '', 'chandal'),
        'micro' => $ident($p['micro'] ?? '', 'clasico'), 'escenario' => $ident($p['escenario'] ?? '', 'sala'),
        'dorsal' => $ent($p['dorsal'] ?? 10, 0, 99), 'inicio' => $ent($p['inicio'] ?? 0, 0, 9),
        'xp' => $ent($p['xp'] ?? 0), 'monedas' => $ent($p['monedas'] ?? 0), 'racha' => $ent($p['racha'] ?? 0, 0, 100000),
        'ppm' => $ent($p['ppm'] ?? 40, 5, 2000), 'ultimoDia' => $fecha($p['ultimoDia'] ?? ''), 'creado' => $fecha($p['creado'] ?? ''),
        'sonido' => !empty($p['sonido']), 'voz' => !empty($p['voz']),
        // El reloj del cliente no puede adelantarse para bloquear el guardado de otros equipos
        'modificado' => min((int) (microtime(true) * 1000) + 300000, max(0, (int) (is_numeric($p['modificado'] ?? 0) ? $p['modificado'] : 0))),
        'teclas' => (object) $teclas, 'misiones' => (object) $misiones, 'derrotas' => (object) $derrotas, 'cromos' => (object) $cromos,
        'academia' => (object) $academia, 'trofeos' => (object) $trofeos, 'dias' => (object) $dias, 'historial' => $historial,
        'compras' => $lista($p['compras'] ?? null, '/^[a-z]{1,12}:[a-z0-9]{1,20}$/', 120),
        'vistos' => $lista($p['vistos'] ?? null, '/^[a-z0-9]{1,12}$/', 30),
        'diaria' => $diaria, 'diploma' => $diploma, 'arcade' => (object) $arcade, 'arcadeHoy' => $arcadeHoy,
        'sobres' => $ent($p['sobres'] ?? 0, 0, 999), 'sobreDia' => $fecha($p['sobreDia'] ?? ''),
    ];
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    fallo('Solo POST', 405);
}
$crudo = file_get_contents('php://input', false, null, 0, MAX_PERFIL + 2000);
$e = json_decode((string) $crudo, true);
if (!is_array($e)) {
    fallo('Petición no válida');
}

try {
    $db = base();
    switch ($e['accion'] ?? '') {
        case 'crear':
            $nombre = trim(mb_substr((string) ($e['nombre'] ?? ''), 0, 30));
            $clave = (string) ($e['clave'] ?? '');
            if ($nombre === '' || mb_strlen($clave) < 6 || strlen($clave) > 200) {
                fallo('Pon un nombre para la familia y una contraseña de al menos 6 caracteres.');
            }
            frenar($db, 'crear', 5, 86400);
            apuntar($db, 'crear');
            do {
                $c = '';
                for ($i = 0; $i < 8; $i++) {
                    $c .= ALFABETO[random_int(0, strlen(ALFABETO) - 1)];
                }
                $c = substr($c, 0, 4) . '-' . substr($c, 4);
                $s = $db->prepare('SELECT 1 FROM familia WHERE codigo = ?');
                $s->execute([$c]);
            } while ($s->fetchColumn());
            $db->prepare('INSERT INTO familia (codigo, nombre, clave, creada) VALUES (?, ?, ?, ?)')
                ->execute([$c, $nombre, password_hash($clave, PASSWORD_DEFAULT), time()]);
            fin(['ok' => true, 'codigo' => $c, 'nombre' => $nombre]);

        case 'entrar':
            $f = familia($db, $e['codigo'] ?? '');
            fin(['ok' => true, 'codigo' => $f['codigo'], 'nombre' => $f['nombre'], 'perfiles' => jugadores($db, $f['codigo'])]);

        case 'guardar':
            $f = familia($db, $e['codigo'] ?? '');
            $p = $e['perfil'] ?? null;
            if (!is_array($p) || !preg_match('/^p[a-z0-9]{4,16}$/', (string) ($p['id'] ?? '')) || !isset($p['nombre'], $p['teclas'], $p['misiones'])) {
                fallo('Jugador no válido');
            }
            $p = limpiar_perfil($p);
            $json = json_encode($p, JSON_UNESCAPED_UNICODE);
            if ($json === false || strlen($json) > MAX_PERFIL) {
                fallo('Jugador demasiado grande');
            }
            $mod = $p['modificado'];
            $s = $db->prepare('SELECT modificado FROM jugador WHERE codigo = ? AND id = ?');
            $s->execute([$f['codigo'], $p['id']]);
            $hay = $s->fetchColumn();
            if ($hay === false) {
                $n = $db->prepare('SELECT COUNT(*) FROM jugador WHERE codigo = ?');
                $n->execute([$f['codigo']]);
                if ((int) $n->fetchColumn() >= MAX_JUGADORES) {
                    fallo('Esta familia ya tiene el máximo de jugadores.');
                }
            } elseif ((int) $hay > $mod) {
                // En el servidor hay una versión más nueva (se jugó en otro equipo): no se pisa
                fin(['ok' => true, 'guardado' => false]);
            }
            $db->prepare('INSERT OR REPLACE INTO jugador (codigo, id, modificado, datos) VALUES (?, ?, ?, ?)')
                ->execute([$f['codigo'], $p['id'], $mod, $json]);
            fin(['ok' => true, 'guardado' => true]);

        case 'padres':
            $f = familia($db, $e['codigo'] ?? '');
            padres($db, $f, $e['clave'] ?? null);
            fin(['ok' => true, 'codigo' => $f['codigo'], 'nombre' => $f['nombre'], 'perfiles' => jugadores($db, $f['codigo'])]);

        case 'borrar':
            $f = familia($db, $e['codigo'] ?? '');
            padres($db, $f, $e['clave'] ?? null);
            $id = is_string($e['id'] ?? null) && preg_match('/^p[a-z0-9]{4,16}$/', $e['id']) ? $e['id'] : '';
            $db->prepare('DELETE FROM jugador WHERE codigo = ? AND id = ?')->execute([$f['codigo'], $id]);
            fin(['ok' => true]);

        default:
            fallo('Acción desconocida');
    }
} catch (Throwable $x) {
    error_log('teclagol api: ' . $x->getMessage());
    fallo('No se puede guardar ahora mismo', 500);
}
