-- Módulos
INSERT INTO modulos (id, codigo, nombre, descripcion, orden, icono, color) VALUES
(1, 'M1', 'Sintaxis y lógica básica', 'Variables, tipos de datos, operadores y expresiones en TypeScript.', 1, 'puzzle-piece', '#6c5ce7'),
(2, 'M2', 'Estructuras condicionales', 'Toma de decisiones con if, else, operadores lógicos y evaluación de expresiones.', 2, 'shuffle', '#0984e3'),
(3, 'M3', 'Ciclos y colecciones', 'Bucles while, for, arreglos y recorrido de colecciones.', 3, 'rotate', '#00b894'),
(4, 'M4', 'Componentes y eventos en Angular', 'Componentes, interpolación, property binding, event binding y two-way binding.', 4, 'cubes', '#e17055');
SELECT setval('modulos_id_seq', 4);

-- pantallas 
INSERT INTO pantallas (id, numero, modulo_id, tipo, titulo, subtitulo, contenido, xp_recompensa) VALUES
(1, 1, NULL, 'bienvenida', 'Bienvenido a LógicaPlay', 'Aprende lógica de programación jugando',
 '{"descripcion":"Una plataforma gamificada con diagnóstico adaptativo que personaliza tu ruta de aprendizaje.","caracteristicas":["Diagnóstico adaptativo","30 pantallas interactivas","Insignias, rachas y ranking"]}'::jsonb, 0),
(2, 2, NULL, 'auth', 'Crea tu cuenta o inicia sesión', 'Tu aventura comienza aquí',
 '{"descripcion":"Regístrate para guardar tu progreso, tus insignias y tu certificado."}'::jsonb, 0),
(3, 3, NULL, 'diagnostico', 'Test diagnóstico adaptativo', 'Descubre tu nivel real en lógica de programación',
 '{"descripcion":"Un test de 10 preguntas que ajusta su dificultad según tus respuestas.","duracion":"8 minutos","reglas":["No hay penalización por equivocarse","La dificultad se adapta a tu desempeño","Al final recibes un nivel y una ruta personalizada"]}'::jsonb, 0),
(4, 4, NULL, 'diagnostico', 'Evaluación con IA adaptativa', 'Responde a tu ritmo',
 '{"descripcion":"La IA adaptativa selecciona cada pregunta según tu habilidad estimada."}'::jsonb, 0),
(5, 5, NULL, 'diagnostico', 'Tu resultado diagnóstico', 'Nivel asignado y recomendaciones',
 '{"descripcion":"Reporte de resultados con desempeño por módulo y nivel asignado."}'::jsonb, 0),
(6, 6, NULL, 'perfil', 'Perfil del estudiante', 'Rachas, insignias y progreso acumulado',
 '{"descripcion":"Consulta y actualiza tu perfil, tu avatar y tus logros."}'::jsonb, 0),
(7, 7, NULL, 'dashboard', 'Dashboard principal', 'Tu centro de aprendizaje',
 '{"descripcion":"Continúa tu ruta, revisa tu progreso y descubre el siguiente reto."}'::jsonb, 0),
(8, 8, NULL, 'glosario', 'Glosario interactivo', 'Diccionario de conceptos de Angular y lógica',
 '{"descripcion":"Busca y filtra los conceptos clave del curso."}'::jsonb, 0),
(9, 9, NULL, 'clasificacion', 'Tabla de clasificación', 'Compite con otros estudiantes',
 '{"descripcion":"Ranking por experiencia (XP) y posición personal."}'::jsonb, 0),

(10, 10, 1, 'leccion', 'Variables y tipos de datos', 'Aprende a guardar información',
 '{"objetivo":"Declarar variables y reconocer los tipos de datos básicos.","teoria":"Una variable es un espacio en memoria con un nombre que nos permite guardar un valor. En TypeScript podemos usar let para valores que cambian y const para valores que no cambian. Los tipos básicos son number, string, boolean y arrays.","ejemplo":"let edad = 18;\nconst nombre = \"Ana\";\nlet activo = true;","tips":["El nombre de una variable no puede empezar con un número.","Usa const cuando el valor no vaya a cambiar.","TypeScript infiere el tipo automáticamente."]}'::jsonb, 20),
(11, 11, 1, 'leccion', 'Operadores y expresiones', 'Calcula y compara valores',
 '{"objetivo":"Utilizar operadores aritméticos y de comparación.","teoria":"Los operadores aritméticos permiten sumar, restar, multiplicar y dividir. Los operadores de comparación devuelven un valor booleano (true o false).","ejemplo":"let total = 2 + 3;      // 5\nlet mayor = 10 > 5;      // true\nlet igual = 5 === \"5\";   // false","tips":["=== compara valor y tipo; == solo valor.","El operador + también concatena textos.","Usa paréntesis para controlar el orden."]}'::jsonb, 20),
(12, 12, 1, 'leccion', 'Arrastrar y soltar: declaraciones', 'Ordena las piezas del código',
 '{"objetivo":"Construir una declaración de variable correctamente.","teoria":"Toda declaración en TypeScript sigue una estructura: palabra clave, nombre, operador de asignación, valor y punto y coma.","ejemplo":"const nombre = \"Ana\";","tips":["const va primero.","El nombre va antes del signo igual.","No olvides el punto y coma final."]}'::jsonb, 20),
(13, 13, 1, 'leccion', 'Completar: tipos de datos', 'Relaciona cada valor con su tipo',
 '{"objetivo":"Identificar el tipo de dato de un valor.","teoria":"Cada valor tiene un tipo: number para números, string para texto, boolean para verdadero/falso y array para colecciones.","ejemplo":"42        -> number\n\"hola\"    -> string\ntrue      -> boolean\n[1, 2, 3] -> array","tips":["Los textos van entre comillas.","true y false no llevan comillas.","Los arreglos usan corchetes."]}'::jsonb, 20),

(14, 14, 2, 'leccion', 'Condicional if', 'Toma decisiones en tu código',
 '{"objetivo":"Escribir una condición simple con if.","teoria":"La estructura if ejecuta un bloque de código solo cuando la condición es verdadera. Es la base de la toma de decisiones en programación.","ejemplo":"let edad = 20;\nif (edad >= 18) {\n  console.log(\"Mayor de edad\");\n}","tips":["La condición va entre paréntesis.","El bloque va entre llaves.","Puedes comparar números y textos."]}'::jsonb, 20),
(15, 15, 2, 'leccion', 'Condicional if / else', 'Dos caminos posibles',
 '{"objetivo":"Usar else para cubrir el caso contrario.","teoria":"Cuando la condición del if es falsa, se ejecuta el bloque else. Así el programa siempre toma un camino.","ejemplo":"if (nota >= 7) {\n  console.log(\"Aprobado\");\n} else {\n  console.log(\"Reprobado\");\n}","tips":["else no lleva condición.","Puedes anidar varios if.","Para muchos casos usa else if."]}'::jsonb, 20),
(16, 16, 2, 'leccion', 'Operadores lógicos', 'Combina condiciones',
 '{"objetivo":"Combinar condiciones con &&, || y !.","teoria":"El operador && (AND) exige que ambas condiciones sean verdaderas. El operador || (OR) basta con que una lo sea. El operador ! (NOT) invierte el valor.","ejemplo":"let puedeEntrar = edad >= 18 && tieneEntrada;\nlet esFinDeSemana = dia === \"sábado\" || dia === \"domingo\";\nlet noActivo = !activo;","tips":["&& es más restrictivo que ||.","!true es false.","Usa paréntesis para agrupar."]}'::jsonb, 20),
(17, 17, 2, 'leccion', 'Evaluador de expresiones', 'Relaciona operadores y significados',
 '{"objetivo":"Reconocer el significado de cada operador lógico.","teoria":"Los operadores lógicos permiten construir condiciones complejas a partir de condiciones simples.","ejemplo":"true && false -> false\ntrue || false -> true\n!false        -> true","tips":["&& significa Y.","|| significa O.","=== compara valor y tipo."]}'::jsonb, 20),

(18, 18, 3, 'leccion', 'Bucle while', 'Repite mientras se cumpla una condición',
 '{"objetivo":"Entender cuántas veces se ejecuta un bucle while.","teoria":"El bucle while repite un bloque mientras su condición sea verdadera. Si la condición nunca cambia, el bucle puede volverse infinito.","ejemplo":"let i = 0;\nwhile (i < 3) {\n  console.log(i);\n  i++;\n}","tips":["Actualiza la variable de control.","Verifica la condición antes de entrar.","Evita bucles infinitos."]}'::jsonb, 20),
(19, 19, 3, 'leccion', 'Bucle for', 'Repite con un contador',
 '{"objetivo":"Completar la estructura de un bucle for.","teoria":"El bucle for agrupa la inicialización, la condición y el incremento en una sola línea. Es ideal cuando sabemos cuántas veces repetir.","ejemplo":"for (let i = 0; i < 5; i++) {\n  console.log(i);\n}","tips":["i++ incrementa el contador en 1.","La condición se evalúa antes de cada vuelta.","Puedes recorrer arreglos con for...of."]}'::jsonb, 20),
(20, 20, 3, 'leccion', 'Recorrer arreglos', 'Ordena el bucle for...of',
 '{"objetivo":"Construir un recorrido de arreglo con for...of.","teoria":"for...of recorre directamente los valores de un arreglo, sin necesidad de manejar índices.","ejemplo":"const frutas = [\"manzana\", \"pera\"];\nfor (const fruta of frutas) {\n  console.log(fruta);\n}","tips":["for...of recorre valores.","for...in recorre índices.","Puedes usar const en cada iteración."]}'::jsonb, 20),
(21, 21, 3, 'leccion', 'Índices y arreglos', 'Accede a posiciones específicas',
 '{"objetivo":"Acceder a un elemento por su índice.","teoria":"Los arreglos comienzan en el índice 0. El primer elemento está en la posición 0, el segundo en la 1 y así sucesivamente.","ejemplo":"const nums = [10, 20, 30];\nconsole.log(nums[1]); // 20","tips":["El primer índice es 0.","length indica cuántos elementos hay.","El último índice es length - 1."]}'::jsonb, 20),
(22, 22, 3, 'leccion', 'Reto de colecciones', 'Completa el acceso al arreglo',
 '{"objetivo":"Aplicar índices para obtener un elemento.","teoria":"Para obtener el primer elemento de un arreglo usamos el índice 0.","ejemplo":"const frutas = [\"manzana\", \"pera\"];\nconsole.log(frutas[0]); // manzana","tips":["El índice 0 es el primero.","No uses comillas para el índice numérico.","Verifica que el índice exista."]}'::jsonb, 20),

(23, 23, 4, 'leccion', '¿Qué es un componente?', 'Bloques reutilizables de interfaz',
 '{"objetivo":"Reconocer la estructura de un componente Angular.","teoria":"Un componente en Angular es una clase decorada con @Component que controla una parte de la interfaz. Tiene un selector, un template y estilos.","ejemplo":"@Component({\n  selector: \"app-saludo\",\n  template: \"<h1>Hola</h1>\"\n})\nexport class SaludoComponent {}","tips":["@Component viene de @angular/core.","El selector se usa como etiqueta HTML.","Cada componente tiene su propia vista."]}'::jsonb, 20),
(24, 24, 4, 'leccion', 'Interpolación y bindings', 'Conecta la lógica con la vista',
 '{"objetivo":"Diferenciar interpolación, property binding, event binding y two-way binding.","teoria":"Angular ofrece varias formas de conectar la clase con el template: {{ }} para interpolar, [propiedad] para property binding, (evento) para event binding y [(ngModel)] para two-way binding.","ejemplo":"{{ nombre }}\n[value]=\"nombre\"\n(click)=\"saludar()\"\n[(ngModel)]=\"nombre\"","tips":["{{ }} muestra datos.","[ ] envía datos hacia el DOM.","( ) escucha eventos del DOM."]}'::jsonb, 20),
(25, 25, 4, 'leccion', 'Eventos de usuario', 'Escucha el clic de un botón',
 '{"objetivo":"Escribir un event binding de clic.","teoria":"El event binding usa paréntesis alrededor del nombre del evento y llama a un método de la clase.","ejemplo":"<button (click)=\"saludar()\">Saludar</button>","tips":["El evento va entre paréntesis.","La llamada va entre comillas.","No olvides los paréntesis del método."]}'::jsonb, 20),
(26, 26, 4, 'leccion', 'Two-way binding', 'Sincroniza formulario y clase',
 '{"objetivo":"Completar un enlace bidireccional con ngModel.","teoria":"[(ngModel)] mantiene sincronizado el valor de un input con una propiedad de la clase. Requiere importar FormsModule.","ejemplo":"<input [(ngModel)]=\"nombre\" />\n<p>Hola {{ nombre }}</p>","tips":["Usa [( )] para two-way binding.","Importa FormsModule.","Sirve para formularios simples."]}'::jsonb, 20),
(27, 27, 4, 'leccion', 'Reto integrador de componentes', 'Ordena los pasos de creación',
 '{"objetivo":"Integrar los pasos para crear y usar un componente.","teoria":"Crear un componente implica definirlo con @Component, configurar su selector y template, importarlo donde se usará y agregar su etiqueta en el HTML.","ejemplo":"1. Crear la clase con @Component\n2. Definir selector y template\n3. Importar el componente\n4. Usar <app-saludo>","tips":["El decorador define los metadatos.","El selector es la etiqueta HTML.","La importación permite reutilizarlo."]}'::jsonb, 20),

(28, 28, NULL, 'feedback', 'Retroalimentación inmediata', 'Aprende de cada intento',
 '{"descripcion":"Revisa si tu respuesta fue correcta, lee la explicación y vuelve a intentarlo."}'::jsonb, 0),
(29, 29, NULL, 'victoria', '¡Nivel completado!', 'Has desbloqueado el siguiente reto',
 '{"descripcion":"Pantalla de victoria con la experiencia ganada y el siguiente nivel."}'::jsonb, 0),
(30, 30, NULL, 'evaluacion', 'Evaluación final y certificado', 'Demuestra todo lo que aprendiste',
 '{"descripcion":"Evaluación final de 10 preguntas. Necesitas 70% para obtener tu certificado interno.","aprobar":70}'::jsonb, 150);
SELECT setval('pantallas_id_seq', 30);

--
aqui estaran los retos con las 18 pantallas que seran las lecciones en 

INSERT INTO retos (id, pantalla_id, tipo, enunciado, codigo, opciones, respuesta_correcta, explicacion, dificultad, xp, orden) VALUES
(1, 10, 'opcion_multiple', '¿Cuál de estas declaraciones es válida en TypeScript?', NULL,
 '["let 2edad = 18;","let edad = 18;","let edad-total = 18;","let class = 18;"]'::jsonb, '1'::jsonb,
 'Los nombres de variables no pueden empezar con números ni contener guiones, y class es una palabra reservada.', -1.2, 20, 1),
(2, 11, 'completar', 'Completa el operador para que total sea 5.', 'let total = 2 ___ 3; // total = 5',
 '["+","-","*","/"]'::jsonb, '0'::jsonb,
 'El operador + suma los dos números: 2 + 3 = 5.', -0.8, 20, 1),
(3, 12, 'ordenar', 'Ordena las piezas para declarar la constante nombre con el valor Ana.', NULL,
 '["=","const",";","nombre","\"Ana\""]'::jsonb, '[1,3,0,4,2]'::jsonb,
 'La estructura correcta es: const nombre = "Ana";', -0.5, 20, 1),
(4, 13, 'emparejar', 'Relaciona cada valor con su tipo de dato.', NULL,
 '{"izquierda":["42","\"hola\"","true","[1, 2, 3]"],"derecha":["texto","arreglo","número","booleano"]}'::jsonb, '[2,0,3,1]'::jsonb,
 '42 es number, "hola" es string, true es boolean y [1, 2, 3] es un array.', -0.2, 20, 1),
(5, 14, 'opcion_multiple', '¿Qué imprime este código?', 'let edad = 20;\nif (edad >= 18) {\n  console.log("Mayor");\n}',
 '["Mayor","Menor","Nada","Error"]'::jsonb, '0'::jsonb,
 'Como 20 es mayor o igual que 18, la condición es verdadera y se imprime Mayor.', -1.0, 20, 1),
(6, 15, 'completar', 'Completa la palabra que cubre el caso contrario.', 'if (nota >= 7) {\n  console.log("Aprobado");\n} ___ {\n  console.log("Reprobado");\n}',
 '["else","else if","if","then"]'::jsonb, '0'::jsonb,
 'else ejecuta el bloque cuando la condición del if es falsa.', -0.6, 20, 1),
(7, 16, 'opcion_multiple', '¿Cuál de estas expresiones es verdadera?', NULL,
 '["5 > 10 && 2 < 3","5 > 10 || 2 < 3","!(2 < 3)","5 === \"5\""]'::jsonb, '1'::jsonb,
 'Con || basta que una condición sea verdadera: 2 < 3 es true, por lo tanto la expresión es true.', 0.1, 20, 1),
(8, 17, 'emparejar', 'Relaciona cada operador con su significado.', NULL,
 '{"izquierda":["&&","||","!","==="],"derecha":["Y lógico","O lógico","Negación","Igualdad estricta"]}'::jsonb, '[0,1,2,3]'::jsonb,
 '&& es AND, || es OR, ! es NOT y === compara valor y tipo.', 0.4, 20, 1),
(9, 18, 'opcion_multiple', '¿Cuántas veces se ejecuta el bloque?', 'let i = 0;\nwhile (i < 3) {\n  i++;\n}',
 '["2","3","4","Infinitas"]'::jsonb, '1'::jsonb,
 'El contador toma los valores 0, 1 y 2: son 3 ejecuciones.', -0.9, 20, 1),
(10, 19, 'completar', 'Completa el incremento del bucle for.', 'for (let i = 0; i < 5; ___) {\n  console.log(i);\n}',
 '["i++","i--","i+","i = 5"]'::jsonb, '0'::jsonb,
 'i++ incrementa el contador en 1 en cada vuelta.', -0.5, 20, 1),
(11, 20, 'ordenar', 'Ordena las piezas para recorrer el arreglo frutas con for...of.', NULL,
 '["console.log(fruta);","for","}","(const fruta of frutas)","{"]'::jsonb, '[1,3,4,0,2]'::jsonb,
 'La estructura correcta es: for (const fruta of frutas) { console.log(fruta); }', 0.0, 20, 1),
(12, 21, 'opcion_multiple', '¿Qué muestra este código?', 'const nums = [10, 20, 30];\nconsole.log(nums[1]);',
 '["10","20","30","undefined"]'::jsonb, '1'::jsonb,
 'El índice 1 corresponde al segundo elemento, que es 20.', -0.3, 20, 1),
(13, 22, 'completar', 'Completa el índice para obtener manzana.', 'const frutas = ["manzana", "pera"];\nconsole.log(frutas[___]); // manzana',
 '["0","1","2","\"manzana\""]'::jsonb, '0'::jsonb,
 'El primer elemento de un arreglo está en el índice 0.', 0.2, 20, 1),
(14, 23, 'opcion_multiple', '¿Qué decorador convierte una clase en componente?', NULL,
 '["@Component","@Injectable","@Input","@NgModule"]'::jsonb, '0'::jsonb,
 '@Component define los metadatos del componente: selector, template y estilos.', -1.0, 20, 1),
(15, 24, 'emparejar', 'Relaciona cada sintaxis con su concepto.', NULL,
 '{"izquierda":["{{ nombre }}","(click)","[value]","[(ngModel)]"],"derecha":["Interpolación","Evento","Property binding","Two-way binding"]}'::jsonb, '[0,1,2,3]'::jsonb,
 'Las llaves interpolan, los paréntesis escuchan eventos, los corchetes envían datos y [( )] crea un enlace bidireccional.', -0.2, 20, 1),
(16, 25, 'opcion_multiple', '¿Qué sintaxis escucha el clic de un botón?', NULL,
 '["(click)=\"saludar()\"","[click]=\"saludar()\"","{{ click }}","onClick=\"saludar()\""]'::jsonb, '0'::jsonb,
 'El event binding usa paréntesis: (click)="saludar()".', 0.3, 20, 1),
(17, 26, 'completar', 'Completa la propiedad para el two-way binding.', '<input [(ngModel)]="___" />',
 '["nombre","Nombre","\"nombre\"","[nombre]"]'::jsonb, '0'::jsonb,
 'ngModel se enlaza con el nombre de la propiedad de la clase: nombre.', 0.6, 20, 1),
(18, 27, 'ordenar', 'Ordena los pasos para crear y usar un componente.', NULL,
 '["Definir selector y template","Importar el componente donde se usa","Crear la clase con @Component","Agregar la etiqueta <app-saludo>"]'::jsonb, '[2,0,1,3]'::jsonb,
 'Primero se crea la clase con @Component, luego se define el selector y template, se importa y finalmente se usa la etiqueta.', 1.0, 20, 1);
SELECT setval('retos_id_seq', 18);


-- tendremos 24 preguntas del par el diagnostic el cual se adaptara al momento

INSERT INTO preguntas_diagnostico (id, modulo, dificultad, habilidad, enunciado, opciones, respuesta_correcta, explicacion, activa) VALUES
(1, 1, -1.5, 'Variables', '¿Cuál de estos nombres es una variable válida?', '["2nombre","nombre_2","nombre-apellido","class"]'::jsonb, 1, 'nombre_2 es válido porque no empieza con número ni usa guiones.', TRUE),
(2, 1, -1.2, 'Tipos de datos', '¿Qué tipo de dato es true?', '["texto","número","booleano","arreglo"]'::jsonb, 2, 'true y false son valores booleanos.', TRUE),
(3, 1, -0.6, 'Operadores', '¿Cuál es el resultado de let x = 5; x = x + 3;?', '["5","8","53","Error"]'::jsonb, 1, 'Se suma 5 + 3 y el resultado 8 se guarda en x.', TRUE),
(4, 1, 0.0, 'Constantes', '¿Cuál palabra clave declara una constante?', '["var","let","const","function"]'::jsonb, 2, 'const declara una constante que no puede reasignarse.', TRUE),
(5, 1, 0.4, 'Tipos de datos', '¿Qué devuelve typeof "hola"?', '["string","number","boolean","object"]'::jsonb, 0, 'El texto "hola" es de tipo string.', TRUE),
(6, 1, 0.9, 'Comparación', '¿Qué operador compara valor y tipo?', '["==","===","=","!="]'::jsonb, 1, '=== compara valor y tipo; == solo compara valor.', TRUE),

(7, 2, -1.5, 'Condicionales', '¿Para qué sirve la estructura if?', '["Repetir instrucciones","Tomar decisiones","Declarar variables","Imprimir en pantalla"]'::jsonb, 1, 'if permite ejecutar código solo si una condición es verdadera.', TRUE),
(8, 2, -1.0, 'Condicionales', 'if (edad >= 18) se ejecuta cuando...', '["edad es menor que 18","edad es exactamente 18","edad es mayor o igual que 18","siempre"]'::jsonb, 2, 'El operador >= significa mayor o igual que.', TRUE),
(9, 2, -0.4, 'Operadores lógicos', '¿Cuál es el resultado de 5 > 3 && 2 > 4?', '["true","false","Error","null"]'::jsonb, 1, '2 > 4 es falso, y con && ambas condiciones deben ser verdaderas.', TRUE),
(10, 2, 0.0, 'Negación', '¿Cuál es el resultado de !false?', '["true","false","0","Error"]'::jsonb, 0, 'El operador ! invierte el valor: !false es true.', TRUE),
(11, 2, 0.5, 'if / else', '¿Qué se imprime si x = 10? if (x > 5) { "A" } else { "B" }', '["A","B","AB","Error"]'::jsonb, 0, '10 > 5 es verdadero, por lo tanto se ejecuta el bloque if e imprime A.', TRUE),
(12, 2, 1.0, 'Operadores lógicos', '¿Cuál es el operador lógico OR?', '["&&","||","!","??"]'::jsonb, 1, '|| representa el OR lógico.', TRUE),

(13, 3, -1.5, 'Bucles', '¿Para qué sirve un bucle?', '["Repetir instrucciones","Declarar variables","Comentar código","Crear estilos"]'::jsonb, 0, 'Los bucles repiten un bloque de instrucciones.', TRUE),
(14, 3, -1.0, 'Bucle for', '¿Cuántas veces se ejecuta for (let i = 0; i < 3; i++)?', '["2","3","4","Infinitas"]'::jsonb, 1, 'i toma los valores 0, 1 y 2: son 3 ejecuciones.', TRUE),
(15, 3, -0.5, 'Arreglos', '¿Cómo se accede al primer elemento de frutas?', '["frutas[1]","frutas[0]","frutas.first","frutas(0)"]'::jsonb, 1, 'Los arreglos comienzan en el índice 0.', TRUE),
(16, 3, 0.0, 'Arreglos', '¿Cuál es el resultado de [1, 2, 3].length?', '["2","3","4","undefined"]'::jsonb, 1, 'El arreglo tiene 3 elementos.', TRUE),
(17, 3, 0.4, 'Bucle while', '¿Qué hace el bucle while?', '["Repite mientras se cumpla una condición","Declara una función","Crea un objeto","Ordena un arreglo"]'::jsonb, 0, 'while repite su bloque mientras la condición sea verdadera.', TRUE),
(18, 3, 1.1, 'for...of', '¿Qué recorre for (const n of [4, 5, 6])?', '["Los índices","Los valores","Las claves","Nada"]'::jsonb, 1, 'for...of recorre directamente los valores del arreglo.', TRUE),

(19, 4, -1.5, 'Componentes', '¿Qué es un componente en Angular?', '["Un bloque reutilizable de interfaz","Una base de datos","Un servidor","Un archivo CSS"]'::jsonb, 0, 'Un componente controla una parte reutilizable de la interfaz.', TRUE),
(20, 4, -1.0, 'Interpolación', '¿Qué sintaxis interpola una variable?', '["{{ nombre }}","[[ nombre ]]","(nombre)","<nombre>"]'::jsonb, 0, 'La interpolación usa dobles llaves.', TRUE),
(21, 4, -0.4, 'Eventos', '¿Qué evento se usa para un clic?', '["(click)","(change)","[click]","{{click}}"]'::jsonb, 0, 'El event binding de clic es (click).', TRUE),
(22, 4, 0.2, 'Two-way binding', '¿Qué hace [(ngModel)]?', '["Enlace bidireccional","Crea rutas","Pinta estilos","Crea servicios"]'::jsonb, 0, '[(ngModel)] sincroniza el input con la propiedad de la clase.', TRUE),
(23, 4, 0.7, 'Decoradores', '¿Qué decorador define un componente?', '["@Component","@Injectable","@NgModule","@Input"]'::jsonb, 0, '@Component convierte una clase en componente.', TRUE),
(24, 4, 1.2, 'Comunicación', '¿Cómo se pasan datos de padre a hijo?', '["@Output","@Input","@ViewChild","@HostListener"]'::jsonb, 1, '@Input permite recibir datos del componente padre.', TRUE);
SELECT setval('preguntas_diagnostico_id_seq', 24);

-- Insignias dando rachas a lo largo de utilizar la app
INSERT INTO insignias (id, codigo, nombre, descripcion, icono, criterio) VALUES
(1, 'primer_paso', 'Primer paso', 'Creaste tu cuenta en LógicaPlay.', 'seedling', 'Registrarse'),
(2, 'diagnostico', 'Diagnóstico completado', 'Terminaste el test diagnóstico adaptativo.', 'brain', 'Finalizar el diagnóstico'),
(3, 'racha_3', 'Racha de 3 días', 'Practicaste durante 3 días seguidos.', 'fire', 'Mantener una racha de 3'),
(4, 'xp_100', '100 XP', 'Acumulaste 100 puntos de experiencia.', 'bolt', 'Alcanzar 100 XP'),
(5, 'xp_500', '500 XP', 'Acumulaste 500 puntos de experiencia.', 'rocket', 'Alcanzar 500 XP'),
(6, 'modulo_1', 'Sintaxis dominada', 'Completaste el Módulo 1.', 'puzzle-piece', 'Completar el módulo 1'),
(7, 'modulo_2', 'Lógica condicional', 'Completaste el Módulo 2.', 'shuffle', 'Completar el módulo 2'),
(8, 'modulo_3', 'Maestro de ciclos', 'Completaste el Módulo 3.', 'rotate', 'Completar el módulo 3'),
(9, 'modulo_4', 'Componentes pro', 'Completaste el Módulo 4.', 'cubes', 'Completar el módulo 4'),
(10, 'perfecto', 'Puntaje perfecto', 'Resolviste un reto sin errores.', 'star', 'Obtener 100 en un reto'),
(11, 'finalista', 'Certificado obtenido', 'Aprobaste la evaluación final.', 'graduation-cap', 'Aprobar la evaluación final');
SELECT setval('insignias_id_seq', 11);

-- tambien se tendra un glossario con palabras claves dento de la app

INSERT INTO glosario (id, termino, definicion, ejemplo, categoria) VALUES
(1, 'Variable', 'Espacio en memoria con un nombre que guarda un valor que puede cambiar.', 'let edad = 18;', 'Fundamentos'),
(2, 'Constante', 'Valor que se declara una vez y no puede reasignarse.', 'const PI = 3.1416;', 'Fundamentos'),
(3, 'Tipo de dato', 'Categoría de un valor: número, texto, booleano o arreglo.', 'let activo: boolean = true;', 'Fundamentos'),
(4, 'String', 'Tipo de dato para texto, escrito entre comillas.', 'let nombre = "Ana";', 'Fundamentos'),
(5, 'Number', 'Tipo de dato numérico, entero o decimal.', 'let precio = 10.5;', 'Fundamentos'),
(6, 'Boolean', 'Tipo de dato con solo dos valores: true o false.', 'let activo = true;', 'Fundamentos'),
(7, 'Operador', 'Símbolo que realiza una operación entre valores.', 'let suma = 2 + 3;', 'Fundamentos'),
(8, 'Condicional', 'Estructura que ejecuta código según una condición.', 'if (edad >= 18) { ... }', 'Condicionales'),
(9, 'if', 'Ejecuta un bloque cuando la condición es verdadera.', 'if (nota >= 7) { ... }', 'Condicionales'),
(10, 'else', 'Ejecuta un bloque cuando la condición del if es falsa.', 'else { ... }', 'Condicionales'),
(11, 'Operador lógico', 'Combina condiciones con &&, || o !.', 'edad >= 18 && tieneEntrada', 'Condicionales'),
(12, 'Bucle', 'Estructura que repite un bloque de instrucciones.', 'while (i < 3) { ... }', 'Ciclos'),
(13, 'while', 'Bucle que repite mientras la condición sea verdadera.', 'while (i < 5) { i++; }', 'Ciclos'),
(14, 'for', 'Bucle con inicialización, condición e incremento.', 'for (let i = 0; i < 5; i++)', 'Ciclos'),
(15, 'Arreglo', 'Colección ordenada de valores.', 'const frutas = ["pera", "uva"];', 'Ciclos'),
(16, 'Índice', 'Posición de un elemento dentro de un arreglo. Empieza en 0.', 'frutas[0]', 'Ciclos'),
(17, 'for...of', 'Recorre directamente los valores de un arreglo.', 'for (const f of frutas) { ... }', 'Ciclos'),
(18, 'Componente', 'Bloque reutilizable de interfaz en Angular.', '@Component({ selector: "app-x" })', 'Angular'),
(19, 'Interpolación', 'Muestra datos de la clase en el template con dobles llaves.', '{{ nombre }}', 'Angular'),
(20, 'Event binding', 'Escucha eventos del DOM y llama a un método.', '(click)="saludar()"', 'Angular'),
(21, 'Property binding', 'Envía datos de la clase hacia una propiedad del DOM.', '[value]="nombre"', 'Angular'),
(22, 'Two-way binding', 'Sincroniza en ambos sentidos el template y la clase.', '[(ngModel)]="nombre"', 'Angular'),
(23, 'Directiva', 'Instrucción que modifica el comportamiento del DOM.', '*ngIf, *ngFor', 'Angular'),
(24, 'Servicio', 'Clase reutilizable para lógica compartida o acceso a datos.', '@Injectable({ providedIn: "root" })', 'Angular'),
(25, 'TypeScript', 'Lenguaje tipado que compila a JavaScript.', 'let edad: number = 18;', 'Fundamentos');
SELECT setval('glosario_id_seq', 25);

-- se tendara usuarios de demostracion para el ingreso a la app
--   demo@logicaplay.com  / Demo1234
--   admin@logicaplay.com / Admin1234

INSERT INTO usuarios (id, nombre, correo, contrasena_hash, rol, avatar, xp, nivel, racha, ultima_actividad, diagnostico_nivel, habilidad, creado_en) VALUES
(1, 'Byron Demo', 'demo@logicaplay.com', '$2b$10$KpN1x9eOkjIwe3EtMav0IOa/kh3zF9CVaR/GnVh6NC4Fo1Fge.ZFW', 'estudiante', '#6c5ce7', 560, 3, 5, CURRENT_DATE, 'intermedio', 0.45, NOW() - INTERVAL '20 days'),
(2, 'Administrador', 'admin@logicaplay.com', '$2b$10$Sfkxa6TrQge.mITchKsx3OEbHwwZG7Hnss1h/9eP1aUDf17x.0Uum', 'admin', '#2d3436', 0, 1, 0, CURRENT_DATE, NULL, 0, NOW() - INTERVAL '30 days'),
(3, 'Ana Torres', 'ana@logicaplay.com', '$2b$10$OIeD7bwSM3FygCvkRsd/n.pq7EMNWrbU118GyVRIlhByWsbc6chkm', 'estudiante', '#0984e3', 920, 5, 7, CURRENT_DATE, 'avanzado', 1.25, NOW() - INTERVAL '25 days'),
(4, 'Luis Pérez', 'luis@logicaplay.com', '$2b$10$OIeD7bwSM3FygCvkRsd/n.pq7EMNWrbU118GyVRIlhByWsbc6chkm', 'estudiante', '#00b894', 740, 4, 3, CURRENT_DATE, 'intermedio', 0.62, NOW() - INTERVAL '18 days'),
(5, 'María Gómez', 'maria@logicaplay.com', '$2b$10$OIeD7bwSM3FygCvkRsd/n.pq7EMNWrbU118GyVRIlhByWsbc6chkm', 'estudiante', '#8e44ad', 680, 4, 4, CURRENT_DATE, 'intermedio', 0.38, NOW() - INTERVAL '15 days'),
(6, 'Carlos Ruiz', 'carlos@logicaplay.com', '$2b$10$OIeD7bwSM3FygCvkRsd/n.pq7EMNWrbU118GyVRIlhByWsbc6chkm', 'estudiante', '#e17055', 430, 3, 2, CURRENT_DATE, 'principiante', -0.55, NOW() - INTERVAL '12 days'),
(7, 'Sofía Díaz', 'sofia@logicaplay.com', '$2b$10$OIeD7bwSM3FygCvkRsd/n.pq7EMNWrbU118GyVRIlhByWsbc6chkm', 'estudiante', '#e84393', 310, 2, 1, CURRENT_DATE, 'principiante', -0.9, NOW() - INTERVAL '9 days'),
(8, 'Diego Vera', 'diego@logicaplay.com', '$2b$10$OIeD7bwSM3FygCvkRsd/n.pq7EMNWrbU118GyVRIlhByWsbc6chkm', 'estudiante', '#e67e22', 150, 1, 1, CURRENT_DATE, 'principiante', -1.3, NOW() - INTERVAL '5 days');
SELECT setval('usuarios_id_seq', 8);

-- Progreso del usuario 
INSERT INTO progreso (usuario_id, pantalla_id, estado, puntaje, intentos, xp_ganado, completado_en) VALUES
(1, 10, 'completado', 100, 1, 20, NOW() - INTERVAL '6 days'),
(1, 11, 'completado', 100, 1, 20, NOW() - INTERVAL '5 days'),
(1, 12, 'completado', 100, 2, 20, NOW() - INTERVAL '4 days'),
(1, 13, 'completado', 100, 1, 20, NOW() - INTERVAL '3 days'),
(1, 14, 'completado', 100, 1, 20, NOW() - INTERVAL '2 days');

INSERT INTO insignias_usuario (usuario_id, insignia_id, obtenida_en) VALUES
(1, 1, NOW() - INTERVAL '20 days'),
(1, 2, NOW() - INTERVAL '19 days'),
(1, 3, NOW() - INTERVAL '3 days'),
(1, 4, NOW() - INTERVAL '10 days'),
(1, 5, NOW() - INTERVAL '2 days'),
(1, 6, NOW() - INTERVAL '4 days'),
(1, 10, NOW() - INTERVAL '6 days');


-- Intento diagnóstico del usuario
INSERT INTO intentos_diagnostico (id, usuario_id, iniciado_en, finalizado_en, puntaje, aciertos, total, habilidad_final, nivel_asignado) VALUES
(1, 1, NOW() - INTERVAL '19 days', NOW() - INTERVAL '19 days' + INTERVAL '8 minutes', 80, 8, 10, 0.45, 'intermedio');
SELECT setval('intentos_diagnostico_id_seq', 1);

INSERT INTO respuestas_diagnostico (intento_id, pregunta_id, opcion_seleccionada, es_correcta, dificultad, respondido_en) VALUES
(1, 1, 1, TRUE, -1.5, NOW() - INTERVAL '19 days'),
(1, 2, 2, TRUE, -1.2, NOW() - INTERVAL '19 days'),
(1, 3, 1, TRUE, -0.6, NOW() - INTERVAL '19 days'),
(1, 4, 2, TRUE, 0.0, NOW() - INTERVAL '19 days'),
(1, 5, 1, FALSE, 0.4, NOW() - INTERVAL '19 days'),
(1, 6, 1, TRUE, 0.9, NOW() - INTERVAL '19 days'),
(1, 7, 1, TRUE, -1.5, NOW() - INTERVAL '19 days'),
(1, 8, 2, TRUE, -1.0, NOW() - INTERVAL '19 days'),
(1, 9, 0, FALSE, -0.4, NOW() - INTERVAL '19 days'),
(1, 10, 0, TRUE, 0.0, NOW() - INTERVAL '19 days');
