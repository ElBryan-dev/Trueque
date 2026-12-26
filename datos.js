/* Qué se convierte en qué. Copia fiel de trueque/formatos.py: si cambia allí, cambia aquí. */
const L = s => s.split(' ');
const IMAGEN = L('png jpg webp avif tiff bmp gif ico heic tga ppm svg psd'), DISENO = L('ai eps');
const MODELO = L('obj stl fbx dae blend ply gltf glb json3d'), COMPRIMIDO = L('zip tar gz');
const AUDIO = L('mp3 wav flac ogg opus m4a aac wma aiff'), VIDEO = L('mp4 mkv mov avi webm wmv flv m4v mpg 3gp');
const WORD = L('docx doc rtf odt'), TEXTO = L('txt md html'), EXCEL = L('xls ods'), TABLA = L('xlsx csv tsv json xml'), POWERPOINT = L('pptx ppt odp');
const A_IMAGEN = L('png jpg webp avif tiff bmp gif ico svg eps pdf'), A_AUDIO = L('mp3 wav m4a flac ogg opus aiff');
const A_MODELO = L('stl obj fbx dae gltf glb ply json3d'), A_DOCUMENTO = L('pdf docx pptx html md txt json csv'), A_VIDEO = L('mp4 mkv mov webm avi gif');
const NOMBRES = { eps: 'EPS vectorial', svg: 'SVG vectorial', txt: 'texto (TXT)', docx: 'Word (DOCX)', xlsx: 'Excel (XLSX)', md: 'Markdown', pptx: 'PowerPoint (PPTX)', json3d: 'JSON 3D', gltf: 'glTF', gz: 'TAR.GZ', blend: 'Blender (BLEND)' };
const CORTO = { json3d: 'JSON 3D', gz: 'TAR.GZ', gltf: 'glTF' };
const EXTENSION = { json3d: 'json', gz: 'tar.gz' };
const PROGRAMAS = { blender: 'Blender', ghostscript: 'Ghostscript', office: 'Microsoft Office' };
const TODOS = Object.keys(PROGRAMAS);
const corto = f => CORTO[f] || f.toUpperCase(), ext = f => EXTENSION[f] || f;

function destinos(f, tiene = TODOS) {
  const t = p => tiene.includes(p);
  if (IMAGEN.includes(f) || f === 'ai' || (f === 'eps' && t('ghostscript'))) return [...A_IMAGEN, ...(f === 'gif' ? ['mp4', 'webm'] : [])];
  if (AUDIO.includes(f)) return A_AUDIO;
  if (VIDEO.includes(f)) return [...A_VIDEO, ...A_AUDIO.slice(0, 3)];
  if (MODELO.includes(f) && (f !== 'blend' || t('blender'))) return [...A_MODELO, ...(t('blender') ? ['blend'] : [])];
  if (COMPRIMIDO.includes(f)) return ['zip', 'tar', 'gz', 'txt'];
  if (f === 'pdf') return ['jpg', 'png', 'webp', 'tiff', ...A_DOCUMENTO.slice(1)];
  if (f === 'docx' || (WORD.includes(f) && t('office'))) return [...A_DOCUMENTO, ...(t('office') ? ['odt', 'rtf'] : [])];
  if (TEXTO.includes(f)) return A_DOCUMENTO;
  if (TABLA.includes(f) || (EXCEL.includes(f) && t('office'))) return L('xlsx csv json pdf docx pptx html md txt');
  if (f === 'pptx' || (POWERPOINT.includes(f) && t('office'))) return A_DOCUMENTO;
  return [];
}
// Programa sin el que ese formato no se puede abrir
const necesita = f => f === 'blend' ? 'blender' : f === 'eps' ? 'ghostscript'
  : [...L('doc rtf odt'), ...EXCEL, 'ppt', 'odp'].includes(f) ? 'office' : '';
const cambios = (f, tiene) => destinos(f, tiene).filter(d => d !== f);

const FAMILIAS = [
  { id: 'imagen', t: 'Imágenes y diseño', f: [...L('jpg png heic webp svg gif psd avif'), 'ai', ...L('ico tiff bmp eps tga ppm')],
    p: 'Las fotos del iPhone, un logo de Illustrator, el PSD que te mandó el diseñador. Se abren y salen en el formato que te piden.',
    d: [['Se conserva', 'La transparencia y el perfil de color cuando el destino los admite. Un GIF animado sigue moviéndose en WEBP.'], ['Cambia', 'Lo transparente pasa a blanco en JPG, BMP y PDF. Un PSD sale con las capas unidas.'], ['Necesita', 'Nada. Solo para abrir EPS hace falta Ghostscript.']] },
  { id: 'documento', t: 'Documentos', f: L('pdf docx pptx txt md html doc rtf odt ppt odp'),
    p: 'Pasa lo escrito de un sitio a otro: un PDF a Word para corregirlo, unos apuntes en Markdown a PDF para entregarlos.',
    d: [['Se conserva', 'Los títulos, las negritas, las listas y las tablas.'], ['Se queda', 'El diseño de página y las imágenes. Un PDF escaneado no tiene texto que sacar.'], ['Necesita', 'Nada para los modernos. DOC, RTF, ODT, PPT y ODP piden Microsoft Office, que además mejora la fidelidad.']] },
  { id: 'tabla', t: 'Tablas y datos', f: L('xlsx csv json xml tsv xls ods'),
    p: 'De la hoja de Excel al JSON que pide el programador, y al revés. También a un documento listo para enviar.',
    d: [['Se conserva', 'Los datos y sus nombres. Un código como 007 sigue siendo 007, no 7.'], ['Cambia', 'Las fórmulas llegan como su resultado. Un libro con varias hojas da un CSV por hoja.'], ['Necesita', 'Nada. XLS y ODS piden Microsoft Office.']] },
  { id: 'modelo', t: 'Modelos 3D', f: L('stl obj fbx glb gltf dae ply blend json3d'),
    p: 'Para que la pieza abra en la impresora, en el motor del juego o en la web, sin instalar un programa de modelado.',
    d: [['Se conserva', 'La geometría, las normales, las UV y los colores, si el destino los guarda. STL solo guarda la forma.'], ['Se queda', 'Las texturas, los huesos y las animaciones.'], ['Necesita', 'Nada. Para leer o crear BLEND hace falta Blender.']] },
  { id: 'video', t: 'Video', f: L('mp4 mov mkv avi webm wmv flv m4v mpg 3gp'),
    p: 'El video que no abre en la tele, el clip que quieres como GIF o la clase de la que solo te interesa el sonido.',
    d: [['Se conserva', 'La primera pista de imagen y la primera de sonido, a buena calidad.'], ['Se queda', 'Los subtítulos y las demás pistas.'], ['Necesita', 'Nada.']] },
  { id: 'audio', t: 'Audio', f: L('mp3 wav flac ogg m4a opus aac wma aiff'),
    p: 'Una nota de voz a MP3, un disco en FLAC para archivar, un WAV para el programa de edición.',
    d: [['Se conserva', 'Todo el sonido si vas a FLAC, WAV o AIFF desde audio de 16 bits.'], ['Cambia', 'MP3, OGG, OPUS y M4A pesan mucho menos a cambio de una pérdida pequeña.'], ['Necesita', 'Nada.']] },
  { id: 'comprimido', t: 'Comprimidos', f: L('zip tar gz'),
    p: 'Empaqueta lo que tengas seleccionado, cambia de envase o sácalo todo ahí mismo.',
    d: [['También hace', 'Una lista en TXT de lo que hay dentro, sin extraerlo.'], ['Se cuida', 'No deja que un archivo comprimido escriba fuera de su carpeta.'], ['Necesita', 'Nada.']] },
];
const FORMATOS = FAMILIAS.flatMap(x => x.f), familiaDe = f => FAMILIAS.find(x => x.f.includes(f)).id;

// Qué pasa exactamente en cada cambio (sale de trueque/motores.py)
function nota(a, b) {
  const fa = familiaDe(a), animado = ['gif', 'webp', 'avif', 'png'].includes(a);
  if (fa === 'imagen') return ({
    png: 'Sin pérdida y con su transparencia.', jpg: 'Calidad 92. Lo transparente pasa a blanco.',
    webp: `Calidad 90, con transparencia.${animado ? ' Si está animado, sigue animado.' : ''}`, avif: 'Calidad 75, con transparencia.',
    tiff: 'Sin pérdida, con compresión LZW.', bmp: 'Sin comprimir. Lo transparente pasa a blanco.',
    gif: `Hasta 256 colores.${animado ? ' Si está animado, sigue animado.' : ''}`, ico: 'Un solo archivo con siete tamaños, de 16 a 256 píxeles.',
    svg: 'Se siguen los bordes y se vuelve a dibujar con curvas.', eps: 'Se siguen los bordes y se guarda en PostScript.',
    pdf: DISENO.includes(a) ? 'Sigue siendo vectorial.' : 'La imagen a 150 puntos por pulgada.',
    mp4: 'La animación, como video H.264.', webm: 'La animación, como video VP9.' })[b];
  if (fa === 'video' || fa === 'audio') return ({
    mp3: 'Calidad variable, alrededor de 190 kbps.', wav: 'Sin comprimir, a 16 bits.', m4a: 'AAC a 192 kbps.', flac: 'Comprimido sin pérdida.',
    ogg: 'Vorbis, calidad 5.', opus: '128 kbps.', aiff: 'Sin comprimir, a 16 bits.',
    mp4: 'H.264 con sonido AAC.', mov: 'H.264 con sonido AAC.', mkv: 'H.264 con sonido AAC.', webm: 'VP9 con sonido Opus.', avi: 'MPEG-4 con sonido MP3.',
    gif: '12 imágenes por segundo, hasta 640 píxeles de ancho y sin sonido.' })[b] + (fa === 'video' && L('mp3 wav m4a').includes(b) ? ' Solo el sonido.' : '');
  if (fa === 'modelo') return b === 'stl' ? 'Solo la forma: STL no guarda colores ni UV.' : 'Pasan geometría, normales, UV y colores.';
  if (fa === 'comprimido') return b === 'txt' ? 'Una lista del contenido, sin extraerlo.' : 'El mismo contenido en otro envase.';
  if (a === 'pdf' && A_IMAGEN.includes(b)) return 'Una imagen por página, a 200 puntos por pulgada.';
  if (a === 'pdf' && b === 'pptx') return 'Cada página como imagen, con su texto en las notas.';
  if (fa === 'tabla') return ({ xlsx: 'Un código como 007 sigue siendo 007.', csv: 'Un archivo por hoja, con el separador de tu Windows.', json: a === 'xml' ? 'Conserva los niveles anidados.' : 'Una ficha por fila, con la cabecera como nombres.' })[b] || 'Los datos, como tabla dentro del documento.';
  return ({ txt: 'Solo el texto.', json: 'Título y bloques: párrafos, listas y tablas.', csv: 'Las tablas que haya; si no hay, el texto por líneas.' })[b] || 'Pasan títulos, negritas, listas y tablas.';
}
