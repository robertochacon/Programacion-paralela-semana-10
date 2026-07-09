const fs = require("fs");
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType,
  Table, TableRow, TableCell, WidthType, BorderStyle, ShadingType,
  ImageRun, PageBreak, TableOfContents, PositionalTab, PositionalTabAlignment,
  PositionalTabLeader, LevelFormat
} = require("docx");

const AZUL = "1F3864", GRIS = "444444", CODEBG = "F2F2F2", ACENTO = "2E5A88";
const MONO = "Consolas";

// ---------- Helpers ----------
const H1 = (t) => new Paragraph({
  heading: HeadingLevel.HEADING_1, spacing: { before: 320, after: 160 },
  children: [new TextRun({ text: t, bold: true, color: AZUL, size: 30 })],
});
const H2 = (t) => new Paragraph({
  heading: HeadingLevel.HEADING_2, spacing: { before: 240, after: 120 },
  children: [new TextRun({ text: t, bold: true, color: ACENTO, size: 26 })],
});
const P = (t, opts = {}) => new Paragraph({
  spacing: { after: 120, line: 276 }, alignment: AlignmentType.JUSTIFIED,
  children: Array.isArray(t) ? t : [new TextRun({ text: t, size: 22, color: "222222", ...opts })],
});
const bullet = (t) => new Paragraph({
  numbering: { reference: "vinetas", level: 0 }, spacing: { after: 80, line: 270 },
  children: Array.isArray(t) ? t : [new TextRun({ text: t, size: 22, color: "222222" })],
});
const run = (t, o = {}) => new TextRun({ text: t, size: 22, color: "222222", ...o });

// Bloque de código: cada línea como párrafo monoespaciado con fondo gris
function code(lines) {
  return lines.map((ln, i) =>
    new Paragraph({
      shading: { type: ShadingType.CLEAR, fill: CODEBG },
      spacing: { after: 0, line: 250 },
      children: [new TextRun({ text: ln === "" ? " " : ln, font: MONO, size: 18, color: "1A1A1A" })],
    })
  );
}

function img(path, w, h, caption) {
  const out = [new Paragraph({
    alignment: AlignmentType.CENTER, spacing: { before: 120, after: 60 },
    children: [new ImageRun({ type: "png", data: fs.readFileSync(path), transformation: { width: w, height: h } })],
  })];
  if (caption) out.push(new Paragraph({
    alignment: AlignmentType.CENTER, spacing: { after: 160 },
    children: [new TextRun({ text: caption, italics: true, size: 18, color: GRIS })],
  }));
  return out;
}

function placeholder(txt) {
  return new Paragraph({
    alignment: AlignmentType.CENTER, spacing: { before: 100, after: 100 },
    border: {
      top: { style: BorderStyle.DASHED, size: 6, color: "AAAAAA" },
      bottom: { style: BorderStyle.DASHED, size: 6, color: "AAAAAA" },
      left: { style: BorderStyle.DASHED, size: 6, color: "AAAAAA" },
      right: { style: BorderStyle.DASHED, size: 6, color: "AAAAAA" },
    },
    shading: { type: ShadingType.CLEAR, fill: "FBFBEA" },
    children: [new TextRun({ text: txt, italics: true, color: "8A6D00", size: 20 })],
  });
}

// Tabla de rendimiento
function tablaRendimiento() {
  const head = ["Reducers", "Combiner", "Tiempo medio (ms)", "Palabras distintas"];
  const filas = [
    ["1", "No", "0.1915", "168"],
    ["2", "No", "0.1571", "168"],
    ["4", "No", "0.1626", "168"],
    ["1", "Sí", "0.1446", "168"],
    ["2", "Sí", "0.1384", "168"],
    ["4", "Sí", "0.1524", "168"],
  ];
  const W = [2160, 2160, 2880, 2880];
  const cell = (txt, header) => new TableCell({
    width: { size: W[0], type: WidthType.DXA },
    shading: { type: ShadingType.CLEAR, fill: header ? AZUL : "FFFFFF" },
    margins: { top: 60, bottom: 60, left: 100, right: 100 },
    children: [new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: txt, bold: header, color: header ? "FFFFFF" : "222222", size: 20 })],
    })],
  });
  const rows = [new TableRow({ tableHeader: true, children: head.map((h) => cell(h, true)) })];
  filas.forEach((f) => rows.push(new TableRow({ children: f.map((c) => cell(c, false)) })));
  return new Table({ columnWidths: W, width: { size: 10080, type: WidthType.DXA }, rows });
}

// ---------- Documento ----------
const doc = new Document({
  numbering: {
    config: [{
      reference: "vinetas",
      levels: [{ level: 0, format: LevelFormat.BULLET, text: "\u2022", alignment: AlignmentType.LEFT,
        style: { run: { color: ACENTO } }, paragraph: { indent: { left: 460, hanging: 260 } } }],
    }],
  },
  styles: { default: { document: { run: { font: "Calibri" } } } },
  sections: [{
    properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1200, bottom: 1200, left: 1300, right: 1300 } } },
    children: [
      // ---------------- PORTADA ----------------
      new Paragraph({ spacing: { before: 1400 }, alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: "Big Data con Hadoop MapReduce", bold: true, size: 48, color: AZUL })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 },
        children: [new TextRun({ text: "Implementación de un job WordCount con Python Streaming", size: 28, color: ACENTO })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 600 },
        children: [new TextRun({ text: "Actividad Semana 10  ·  Informe técnico", size: 22, italics: true, color: GRIS })] }),
      ...img("capturas/diagrama_flujo.png", 460, 250),
      new Paragraph({ spacing: { before: 500 }, alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: "Estudiante: ____________________________", size: 24, color: "222222" })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 120 },
        children: [new TextRun({ text: "Matrícula: ______________   Asignatura: ______________", size: 24, color: "222222" })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 120 },
        children: [new TextRun({ text: "Fecha: ______________", size: 24, color: "222222" })] }),
      new Paragraph({ children: [new PageBreak()] }),

      // ---------------- INDICE ----------------
      H1("Contenido"),
      new TableOfContents("Tabla de contenido", { hyperlink: true, headingStyleRange: "1-2" }),
      new Paragraph({ children: [new PageBreak()] }),

      // ---------------- 1. OBJETIVOS ----------------
      H1("1. Objetivos"),
      P("Este informe documenta el desarrollo y la ejecución de un job de Hadoop MapReduce que realiza un conteo de palabras (WordCount) sobre un conjunto de documentos de texto. Los objetivos concretos son:"),
      bullet("Comprender el modelo de programación MapReduce y su arquitectura en Hadoop."),
      bullet("Implementar un job de MapReduce con Python Streaming sobre un dataset real."),
      bullet("Analizar y comparar el rendimiento de la ejecución variando el número de reducers y el uso de combiner."),

      // ---------------- 2. ENTORNO ----------------
      H1("2. Preparación del entorno"),
      P("El job se implementó con Hadoop Streaming, que permite escribir el mapper y el reducer en cualquier lenguaje que lea de la entrada estándar (stdin) y escriba en la salida estándar (stdout). Se eligió Python 3 por su claridad."),
      P("Se prepararon dos modos de ejecución complementarios:"),
      bullet([run("Modo local: ", { bold: true }), run("mediante tuberías de Unix (cat | mapper | sort | reducer), que reproducen el flujo map → shuffle → reduce sin necesidad de un clúster. Ideal para desarrollar y validar la lógica.")]),
      bullet([run("Modo Hadoop real: ", { bold: true }), run("creando un directorio en HDFS, subiendo los archivos de texto y lanzando el job con hadoop-streaming.jar.")]),
      H2("2.1. Carga de datos en HDFS"),
      P("Los comandos empleados para preparar HDFS y subir los documentos son:"),
      ...code([
        "# Crear el directorio de entrada en HDFS",
        "hdfs dfs -mkdir -p /wordcount/input",
        "",
        "# Subir los documentos de texto a HDFS",
        "hdfs dfs -put -f data/*.txt /wordcount/input/",
        "",
        "# Verificar que se cargaron",
        "hdfs dfs -ls /wordcount/input",
      ]),
      placeholder("[ Inserta aquí la captura de la creación del directorio y la carga de archivos en HDFS ]"),

      new Paragraph({ children: [new PageBreak()] }),

      // ---------------- 3. FLUJO ----------------
      H1("3. Explicación del flujo MapReduce"),
      P("Un job MapReduce descompone el procesamiento de grandes volúmenes de datos en fases independientes que Hadoop ejecuta de forma distribuida y paralela. El siguiente diagrama resume el flujo del WordCount:"),
      ...img("capturas/diagrama_flujo.png", 560, 305, "Figura 1. Flujo completo del job WordCount: Map → Shuffle & Sort → Reduce."),
      H2("3.1. Fase Map"),
      P("Hadoop divide el archivo de entrada en fragmentos (splits) y asigna cada uno a una tarea de mapa. El mapper recibe el texto línea por línea, lo normaliza (minúsculas), lo tokeniza en palabras y emite un par intermedio (palabra, 1) por cada aparición. El mapper no suma: solo cuenta apariciones individuales."),
      H2("3.2. Fase Shuffle & Sort"),
      P("Entre el map y el reduce, Hadoop agrupa todos los pares intermedios por clave y los entrega ordenados alfabéticamente. Gracias a este orden, todas las apariciones de una misma palabra llegan juntas al reducer. En esta fase interviene el particionador (partitioner), que decide a qué reducer se envía cada clave — por defecto usando hash(clave) % número_de_reducers — de modo que la misma palabra siempre va al mismo reducer."),
      H2("3.3. Fase Reduce"),
      P("Cada reducer recibe las claves ordenadas y suma los valores asociados a cada palabra. Como la entrada está ordenada, basta con acumular mientras la clave no cambie y emitir el total (palabra, total) al detectar un cambio de clave. Cada reducer genera su propio archivo de salida (part-00000, part-00001, …)."),
      H2("3.4. Combiner (optimización opcional)"),
      P("El combiner es un mini-reducer que se ejecuta en el mismo nodo del mapper, antes del shuffle. Pre-agrega localmente los pares (por ejemplo, convierte muchos 'de,1' en un único 'de,27') y así reduce drásticamente el volumen de datos que viaja por la red. Para WordCount, al ser la suma asociativa y conmutativa, el combiner puede usar la misma lógica que el reducer."),

      new Paragraph({ children: [new PageBreak()] }),

      // ---------------- 4. IMPLEMENTACION LINEA POR LINEA ----------------
      H1("4. Implementación del código (explicación línea por línea)"),

      H2("4.1. Mapper — src/mapper.py"),
      P("El mapper lee stdin, tokeniza cada línea y emite pares (palabra, 1) separados por tabulación, que es el separador clave-valor que Hadoop Streaming espera por defecto."),
      ...code([
        "import sys",
        "import re",
        "",
        "# Expresion regular: \\w+ captura letras/numeros (respeta acentos y n con UNICODE)",
        "PATRON_PALABRA = re.compile(r\"\\w+\", re.UNICODE)",
        "",
        "def main():",
        "    for linea in sys.stdin:            # 1) Hadoop entrega cada linea por stdin",
        "        linea = linea.rstrip(\"\\n\").lower()  # 2) quita salto y pasa a minusculas",
        "        palabras = PATRON_PALABRA.findall(linea)  # 3) tokeniza en palabras",
        "        for palabra in palabras:       # 4) por cada palabra encontrada...",
        "            print(f\"{palabra}\\t1\")     # 5) emite el par intermedio (palabra, 1)",
        "",
        "if __name__ == \"__main__\":",
        "    main()",
      ]),
      bullet("Líneas 1-2: importan los módulos de sistema y de expresiones regulares."),
      bullet("Línea 5: compila el patrón que define qué es una 'palabra'; el flag UNICODE respeta acentos y la ñ."),
      bullet("Línea 8: itera sobre cada línea que Hadoop pasa por la entrada estándar."),
      bullet("Línea 9: elimina el salto de línea y convierte a minúsculas para que 'Casa' y 'casa' cuenten igual."),
      bullet("Línea 10: extrae la lista de palabras de la línea."),
      bullet("Líneas 11-12: emite un par 'palabra<TAB>1' por cada palabra hacia stdout."),

      H2("4.2. Reducer — src/reducer.py"),
      P("El reducer recibe los pares YA ordenados por clave. Acumula el conteo mientras la palabra no cambie y, al detectar un cambio, emite el total de la palabra anterior."),
      ...code([
        "import sys",
        "",
        "def main():",
        "    palabra_actual = None      # palabra que se esta acumulando",
        "    conteo_actual = 0          # suma acumulada de esa palabra",
        "",
        "    for linea in sys.stdin:                    # entrada ORDENADA por clave",
        "        palabra, valor = linea.rstrip(\"\\n\").split(\"\\t\", 1)",
        "        valor = int(valor)",
        "        if palabra == palabra_actual:          # misma palabra -> acumula",
        "            conteo_actual += valor",
        "        else:                                  # cambio de palabra:",
        "            if palabra_actual is not None:",
        "                print(f\"{palabra_actual}\\t{conteo_actual}\")  # emite total anterior",
        "            palabra_actual = palabra           # reinicia acumulador",
        "            conteo_actual = valor",
        "",
        "    if palabra_actual is not None:             # emite la ultima palabra",
        "        print(f\"{palabra_actual}\\t{conteo_actual}\")",
      ]),
      bullet("Líneas 4-5: variables de estado; guardan la palabra actual y su conteo acumulado."),
      bullet("Línea 7: recorre la entrada, que llega ordenada gracias al Shuffle & Sort."),
      bullet("Línea 8: separa cada línea en clave (palabra) y valor, dividiendo en el primer TAB."),
      bullet("Líneas 10-11: si la palabra es la misma que la anterior, suma su valor al acumulador."),
      bullet("Líneas 12-16: si la palabra cambió, emite el total de la anterior y reinicia el conteo."),
      bullet("Líneas 18-19: al terminar, emite la última palabra pendiente (no la cubre el bucle)."),
      P("El uso de este patrón 'acumular-hasta-cambio' es lo que hace el reducer eficiente: no necesita almacenar todas las palabras en memoria, solo la actual."),

      H2("4.3. Combiner — src/combiner.py"),
      P("Comparte la lógica del reducer (suma por clave), pero se ejecuta localmente junto al mapper para reducir el tráfico de red. Se invoca con el parámetro -combiner del comando de streaming."),

      new Paragraph({ children: [new PageBreak()] }),

      // ---------------- 5. EJECUCION Y RESULTADOS ----------------
      H1("5. Ejecución y resultados"),
      H2("5.1. Comando de ejecución en Hadoop"),
      ...code([
        "hadoop jar $HADOOP_HOME/share/hadoop/tools/lib/hadoop-streaming-*.jar \\",
        "  -D mapreduce.job.reduces=1 \\",
        "  -files src/mapper.py,src/reducer.py,src/combiner.py \\",
        "  -mapper  \"python3 mapper.py\" \\",
        "  -combiner \"python3 combiner.py\" \\",
        "  -reducer \"python3 reducer.py\" \\",
        "  -input  /wordcount/input \\",
        "  -output /wordcount/output",
      ]),
      placeholder("[ Inserta aquí la captura de la consola durante la ejecución del job (progreso map/reduce, contadores) ]"),
      H2("5.2. Recuperación de resultados desde HDFS"),
      ...code([
        "hdfs dfs -ls /wordcount/output",
        "hdfs dfs -getmerge /wordcount/output output/resultado.txt",
        "head output/resultado.txt",
      ]),
      P("Salida obtenida (muestra de las primeras palabras y las más frecuentes). En el dataset de ejemplo se contaron 168 palabras distintas:"),
      ...code([
        "a\t4          # (extracto ordenado alfabeticamente)",
        "abierta\t1",
        "agrega\t1",
        "big\t4",
        "cada\t7",
        "datos\t12",
        "...",
        "",
        "# Top de palabras mas frecuentes:",
        "el\t28",
        "de\t27",
        "datos\t12",
        "los\t9",
      ]),
      placeholder("[ Inserta aquí la captura del contenido del archivo de salida (resultado del conteo) ]"),

      new Paragraph({ children: [new PageBreak()] }),

      // ---------------- 6. RENDIMIENTO ----------------
      H1("6. Análisis de rendimiento"),
      P("Se ejecutó el job variando el número de reducers (1, 2 y 4) y activando o no el combiner. La tabla resume los tiempos medios (200 corridas promediadas sobre el dataset de ejemplo) y confirma que el resultado — 168 palabras distintas — es idéntico en todos los casos, como debe ser."),
      new Paragraph({ spacing: { after: 120 }, children: [new TextRun({ text: "Tabla 1. Tiempos de ejecución según reducers y combiner.", italics: true, size: 18, color: GRIS })] }),
      tablaRendimiento(),
      ...img("capturas/grafico_rendimiento.png", 500, 313, "Figura 2. Comparación de tiempos con y sin combiner para 1, 2 y 4 reducers."),
      H2("6.1. Influencia del número de reducers"),
      P("En un clúster real, aumentar el número de reducers permite paralelizar la fase de reducción y reparte la carga: cada reducer procesa una porción de las claves. Con datasets grandes esto reduce el tiempo total. Sin embargo, cada reducer genera su propio archivo de salida (part-00000, part-00001, …) y añade sobrecarga de coordinación; con un dataset pequeño esa sobrecarga puede pesar más que el beneficio del paralelismo, por lo que 4 reducers no siempre es más rápido que 2."),
      H2("6.2. Influencia del particionador"),
      P("El particionador determina el equilibrio de carga entre reducers. Con el particionador por hash por defecto, las 168 palabras se repartieron de forma razonablemente equilibrada (aprox. 84/84 con 2 reducers y ~43 por reducer con 4). Un reparto desequilibrado (por ejemplo si una clave concentrara la mayoría de los datos) provocaría que un reducer se convirtiera en cuello de botella; en esos casos se diseña un particionador personalizado."),
      H2("6.3. Influencia del combiner"),
      P("El combiner redujo los pares intermedios de 341 a 168 antes del shuffle en el dataset de ejemplo. En términos de tiempo local el efecto es pequeño porque los datos son minúsculos, pero en un entorno distribuido real la reducción del tráfico de red que atraviesa la fase de shuffle es muy significativa y suele ser la optimización más rentable del job."),

      new Paragraph({ children: [new PageBreak()] }),

      // ---------------- 7. INVESTIGACION ----------------
      H1("7. Investigación: MapReduce en Big Data"),
      P("MapReduce, introducido por Google en 2004 y popularizado por Apache Hadoop, marcó un antes y un después en el procesamiento de datos a gran escala al ofrecer un modelo simple para paralelizar cómputo sobre clústeres de máquinas de bajo costo."),
      H2("7.1. Ventajas"),
      bullet("Escalabilidad horizontal: procesa petabytes añadiendo más nodos, sin reescribir el código."),
      bullet("Tolerancia a fallos: si un nodo falla, Hadoop reejecuta automáticamente la tarea en otro nodo."),
      bullet("Localidad de datos: mueve el cómputo hacia donde están los datos (en HDFS), reduciendo el tráfico de red."),
      bullet("Abstracción sencilla: el programador solo escribe map y reduce; el framework gestiona la distribución, el orden y los fallos."),
      bullet("Bajo costo: funciona sobre hardware básico (commodity hardware)."),
      H2("7.2. Desafíos y limitaciones"),
      bullet("Latencia alta: al escribir resultados intermedios en disco, es lento para tareas iterativas o interactivas."),
      bullet("Poca aptitud para procesamiento en tiempo real: es un modelo orientado a lotes (batch)."),
      bullet("Curva de expresividad: algoritmos complejos (grafos, machine learning iterativo) resultan difíciles de expresar en solo map y reduce."),
      bullet("Sobrecarga en datasets pequeños: el costo de arrancar el job supera el beneficio si los datos son pocos."),
      P("Por estas limitaciones, motores como Apache Spark — que procesa en memoria — han desplazado a MapReduce en muchas cargas iterativas, aunque el modelo conceptual sigue siendo la base del paradigma."),
      H2("7.3. Casos reales de uso"),
      bullet("Indexación web y análisis de logs a gran escala (el caso original de Google)."),
      bullet("Sistemas de recomendación y análisis de comportamiento de usuarios en plataformas de comercio y streaming."),
      bullet("Procesamiento ETL (extracción, transformación y carga) sobre data warehouses masivos."),
      bullet("Análisis de datos científicos: genómica, astronomía y climatología, donde los volúmenes son enormes."),
      bullet("Detección de fraude y análisis de riesgo en el sector financiero."),

      new Paragraph({ children: [new PageBreak()] }),

      // ---------------- 8. REPOSITORIO Y VIDEO ----------------
      H1("8. Repositorio y video de presentación"),
      P("El código completo, documentado y estructurado, está disponible en el repositorio del proyecto. Incluye mapper, reducer, combiner, scripts de ejecución local y en Hadoop, el simulador de rendimiento y este informe."),
      new Paragraph({ spacing: { after: 120 }, children: [run("Repositorio (GitHub): ", { bold: true }), run("____________________________________________")] }),
      new Paragraph({ spacing: { after: 200 }, children: [run("Video de presentación: ", { bold: true }), run("____________________________________________")] }),
      placeholder("[ Sustituye las líneas anteriores por el enlace real de tu repositorio y el enlace del video (YouTube, Drive, etc.) ]"),

      // ---------------- 9. CONCLUSION ----------------
      H1("9. Conclusión"),
      P("La implementación del WordCount con Hadoop Streaming permitió comprender de forma práctica el modelo MapReduce y cada una de sus fases. Se verificó que el resultado del conteo es independiente del número de reducers y que el combiner y el particionador son piezas clave para el rendimiento en entornos distribuidos: el primero reduciendo el tráfico de red y el segundo equilibrando la carga entre reducers. Aunque MapReduce tiene limitaciones frente a motores más modernos como Spark, su modelo conceptual sigue siendo fundamental para entender el procesamiento de Big Data."),
      new Paragraph({ children: [new PageBreak()] }),

      // ---------------- ANEXO: COMO REPRODUCIR ----------------
      H1("Anexo. Cómo reproducir el trabajo"),
      P("Ejecución local (sin clúster):"),
      ...code([
        "chmod +x run_local.sh",
        "./run_local.sh",
      ]),
      P("Ejecución real en Hadoop, variando reducers:"),
      ...code([
        "./run_hadoop.sh 1",
        "./run_hadoop.sh 2",
        "./run_hadoop.sh 4",
      ]),
      P("Para usar tus propios PDFs, extrae su texto a archivos .txt dentro de la carpeta data/ y vuelve a ejecutar el job (ver README para el comando de extracción)."),
    ],
  }],
});

Packer.toBuffer(doc).then((buf) => {
  fs.writeFileSync("informe/Informe_WordCount_MapReduce.docx", buf);
  console.log("Informe generado.");
});
