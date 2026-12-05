// Palabras frecuentes del español. El generador solo usa las que se pueden escribir
// con las teclas que el alumno ya tiene desbloqueadas; si hay pocas, inventa sílabas.
window.PALABRAS = [...new Set((`
sala salsa falda alas las sal da ala dad lada asa asas
esa ese esas esos sed fe de le se del seda deja dejas leal jefe jefa fea feas dale sale ella ellas fase falsa sea dedal
idea ideas isla islas fiel dile dije dijo lis
risa res era eres leer feria dar ir rey  rica rico ser  ras raso rosa rosas oro aro libro libre
los lo la el al le me te yo tu su mi un una uno unos unas sus mis tus nos os
que quien cual como cuando donde porque pero para por con sin sobre entre desde hasta hacia contra
casa casas cosa cosas mesa mesas silla sillas sol luna mar   lago monte  flor flores hoja hojas
perro perros gato gatos pato patos oso osos lobo lobos   ratones pez peces  vaca vacas
caballo cerdo oveja conejo tigre mono jirafa zorro rana ranas pulpo ballena  tortuga abeja hormiga
madre padre hijo hija hermano hermana abuelo abuela   primo prima amigo amiga amigos  
mano manos pie pies dedo dedos ojo ojos boca nariz oreja pelo cara brazo pierna diente dientes
rojo roja azul verde amarillo blanco blanca negro negra gris rosa morado naranja 
uno dos tres cuatro cinco seis siete ocho nueve diez cien mil
agua pan leche queso huevo fruta sopa arroz pasta carne pollo pescado sal  miel tarta galleta
manzana pera uva uvas fresa     kiwi naranja tomate patata cebolla
coche tren barco  moto bici bus  cohete nave globo
escuela clase libro  papel goma regla mochila tiza mesa profe recreo deberes examen nota
juego jugar juega correr salta saltar nadar bailar cantar pintar leer escribir dormir comer beber
mira mirar ver vemos veo oye  sabe saber puede poder quiere querer tiene tener hace hacer dice decir
va vamos van voy fue fui era eran es son soy somos esta  estoy hay
bien mal  menos muy mucho mucha poco poca todo toda todos nada algo siempre nunca hoy ayer luego
  noche tarde  semana mes  hora horas tiempo rato
grande grandes alto alta bajo baja largo larga corto corta nuevo nueva viejo vieja feliz triste
 lento   bonito bonita feo limpio sucio  calor fuerte suave dulce
calle ciudad pueblo campo playa parque tienda plaza puerta ventana pared suelo techo cama cocina
  fiesta regalo sorpresa juguete pelota  cuento dibujo color colores
rey reina castillo  hada mago bruja pirata tesoro mapa isla barco espada escudo
nube nubes lluvia nieve viento cielo estrella estrellas planeta tierra fuego piedra arena
feliz alegre risa sonrisa abrazo beso gracias hola  favor  claro vale
tecla teclas teclado dedo dedos pantalla  letra letras palabra palabras frase punto coma
kilo koala kayak karate kiosco ketchup
zapato zapatos zumo zona azul  cruz luz paz voz vez taza pozo pez nariz
examen taxi saxo boxeo texto 
wifi web kiwi
queso quiso quema quince quinto parque bosque
yate yema yogur rayo playa joya hoyo suyo tuyo mayo
gente genial gigante girasol jirafa  joven julio junio
hueso huevo hielo hierba humo
vela velas vaso vino verano viaje vida vivir volar
bota botas baile barro beso bolsa burro bueno buena
picar pico pino pila pipa pato papa  puma
cama cara caro cielo cine cola copa cubo cuna
mono mesa mina moto mula nido nube nota nudo
tomate todo tela tapa taza tubo toro topo
lado lana lata lima lobo lodo loro luna
dado dama dedo diva duda duro
fama faro foca fila fino foto
 jarra jaula jota jugo junto
ramo rana rata rueda rubio ruido
saco sapo seta silla sopa suma
gato gafas gallo gorro gota gusano
habla hada hola hora horno
` + ' ' + `
canción camión ratón limón melón avión jamón corazón balón botón león jardín delfín
árbol lápiz azúcar fácil difícil rápido música médico página número sábado miércoles
está están también aquí allí así después además más qué cómo cuándo dónde
café sofá papá mamá bebé pingüino mañana niño niña año montaña araña piña uña
él tú mí sí sólo día días país maíz baúl río tío tía frío
`).split(/\s+/).filter(Boolean))];
