// English phrase keys keep the source readable. One row: English | 简体中文 | Português | Español | Deutsch.
const rows = `
Scenario name|场景名称|Nome do cenário|Nombre del escenario|Szenarioname
Steps run in order. A failure skips every remaining step. No rollback is performed.|步骤按顺序运行，失败后跳过剩余步骤，不自动回滚。|Os passos seguem a ordem. Uma falha ignora os restantes. Sem reversão.|Los pasos siguen el orden. Un fallo omite los restantes. Sin reversión.|Schritte laufen der Reihe nach. Bei Fehler werden übrige übersprungen. Kein Zurücksetzen.
Step|步骤|Passo|Paso|Schritt
Steps|步骤数|Passos|Pasos|Schritte
Move up|上移|Subir|Subir|Nach oben
Move down|下移|Descer|Bajar|Nach unten
Remove step|删除步骤|Remover passo|Eliminar paso|Schritt entfernen
Reference an earlier response with|引用前面响应的格式：|Referencie uma resposta anterior com|Referencia una respuesta anterior con|Frühere Antwort referenzieren mit
Add step|添加步骤|Adicionar passo|Añadir paso|Schritt hinzufügen
Run scenario|运行场景|Executar cenário|Ejecutar escenario|Szenario ausführen
Step report|步骤报告|Relatório de passos|Informe de pasos|Schrittbericht
Report uses the saved snapshot from this run. Unsaved edits are not shown.|报告使用本次运行的保存快照，不反映未保存的编辑。|O relatório usa o registo desta execução, sem alterações não guardadas.|El informe usa la copia de esta ejecución, sin cambios no guardados.|Bericht nutzt den Schnappschuss dieser Ausführung, ohne ungespeicherte Änderungen.
All steps run again. Local writes change the demo counter and cannot be rolled back automatically. ME steps are read-only.|所有步骤会重新执行；本地写入会修改演示计数器，不自动回滚。ME 步骤仅查询。|Todos os passos serão repetidos. Escritas locais alteram o contador sem reversão automática. Passos ME são só de leitura.|Se repetirán todos los pasos. Las escrituras locales cambian el contador sin reversión automática. Los pasos ME son de solo lectura.|Alle Schritte werden erneut ausgeführt. Lokales Schreiben ändert den Zähler ohne automatisches Zurücksetzen. ME-Schritte lesen nur.
Confirm and run|确认并运行|Confirmar e executar|Confirmar y ejecutar|Bestätigen und ausführen
New scenario|新场景|Novo cenário|Nuevo escenario|Neues Szenario
Create scenario|创建场景|Criar cenário|Crear escenario|Szenario erstellen
Convert to scenario|转为场景|Converter em cenário|Convertir en escenario|In Szenario umwandeln
Invalid step reference.|步骤引用格式无效。|Referência de passo inválida.|Referencia de paso no válida.|Ungültiger Schrittverweis.
Scenario data is nested too deeply.|场景数据嵌套层级过深。|Dados do cenário demasiado aninhados.|Datos del escenario demasiado anidados.|Szenariodaten sind zu tief verschachtelt.
All steps must use the same network.|所有步骤必须使用同一网络。|Todos os passos devem usar a mesma rede.|Todos los pasos deben usar la misma red.|Alle Schritte müssen dasselbe Netzwerk verwenden.
Step IDs must be unique.|步骤 ID 不能重复。|Os IDs dos passos devem ser únicos.|Los IDs de paso deben ser únicos.|Schritt-IDs müssen eindeutig sein.
References must target an earlier step.|只能引用前面的步骤。|As referências devem apontar a passos anteriores.|Las referencias deben apuntar a pasos anteriores.|Verweise dürfen nur auf frühere Schritte zeigen.
Referenced response path does not exist.|引用的响应路径不存在。|O caminho de resposta referenciado não existe.|La ruta de respuesta referenciada no existe.|Referenzierter Antwortpfad existiert nicht.
This scenario is already running.|此场景正在运行。|Este cenário já está em execução.|Este escenario ya se está ejecutando.|Dieses Szenario wird bereits ausgeführt.
Expected condition|预期条件|Condição esperada|Condición esperada|Erwartete Bedingung
one saved test|个已保存测试|teste guardado|prueba guardada|gespeicherter Test
one saved test in this workspace|个已保存测试|teste guardado neste espaço|prueba guardada en este espacio|gespeicherter Test in diesem Arbeitsbereich
Node HTTP error|节点返回 HTTP {status}。|O nó devolveu HTTP {status}.|El nodo devolvió HTTP {status}.|Knoten lieferte HTTP {status}.
Wrong network error|网络不匹配：预期 {expected}，收到 {actual}。|Rede incorreta: esperado {expected}, recebido {actual}.|Red incorrecta: se esperaba {expected}, se recibió {actual}.|Falsches Netzwerk: erwartet {expected}, erhalten {actual}.
Invalid JSON. Check request parameters.|JSON 格式无效，请检查请求参数。|JSON inválido. Verifique os parâmetros.|JSON no válido. Revisa los parámetros.|Ungültiges JSON. Anfrageparameter prüfen.
Enter valid JSON for the expected value.|请输入有效的 JSON 预期值。|Introduza JSON válido para o valor esperado.|Introduce JSON válido para el valor esperado.|Gültiges JSON für den Sollwert eingeben.
Use a valid dot-separated response path.|请输入有效的点分隔响应路径。|Use um caminho válido separado por pontos.|Usa una ruta válida separada por puntos.|Gültigen, durch Punkte getrennten Antwortpfad verwenden.
value must be a non-negative safe integer; no other fields are supported.|value 必须是非负安全整数，不支持其他字段。|value deve ser um inteiro seguro não negativo; sem outros campos.|value debe ser un entero seguro no negativo; sin otros campos.|value muss eine nicht negative sichere Ganzzahl sein; keine anderen Felder erlaubt.
This query expects an empty JSON object: {}.|此查询需要空 JSON 对象：{}。|Esta consulta espera um objeto JSON vazio: {}.|Esta consulta espera un objeto JSON vacío: {}.|Diese Abfrage erwartet ein leeres JSON-Objekt: {}.
Network status expects {}.|网络状态查询需要 {}。|O estado da rede espera {}.|El estado de red espera {}.|Netzwerkstatus erwartet {}.
Unsupported ME query.|不支持的 ME 查询。|Consulta ME não suportada.|Consulta ME no compatible.|Nicht unterstützte ME-Abfrage.
height must be a positive integer string, or omit it for the latest block.|height 必须是正整数字符串，省略则查询最新区块。|height deve ser um inteiro positivo como texto; omita para o bloco mais recente.|height debe ser un entero positivo como texto; omítelo para el último bloque.|height muss eine positive Ganzzahl als Zeichenfolge sein; für neuesten Block weglassen.
ME node returned an invalid status response.|ME 节点返回了无效状态响应。|O nó ME devolveu um estado inválido.|El nodo ME devolvió un estado no válido.|ME-Knoten lieferte eine ungültige Statusantwort.
ME node returned an invalid block or mismatched network.|ME 节点返回了无效区块或不匹配的网络。|O nó ME devolveu bloco inválido ou rede incompatível.|El nodo ME devolvió un bloque no válido o una red distinta.|ME-Knoten lieferte einen ungültigen Block oder ein falsches Netzwerk.
ME node returned a different block height than requested.|ME 节点返回的区块高度与请求不符。|O nó ME devolveu uma altura diferente da pedida.|El nodo ME devolvió una altura distinta de la solicitada.|ME-Knoten lieferte eine andere Blockhöhe als angefordert.
Saved test network does not match its operation.|保存的测试网络与操作不匹配。|A rede do teste guardado não corresponde à operação.|La red de la prueba guardada no coincide con la operación.|Netzwerk des gespeicherten Tests passt nicht zur Operation.
Test not found.|未找到测试。|Teste não encontrado.|Prueba no encontrada.|Test nicht gefunden.
fetch failed|节点请求失败，请检查网络后重试。|Falha no pedido ao nó. Verifique a rede.|Error al consultar el nodo. Revisa la conexión.|Knotenanfrage fehlgeschlagen. Netzwerk prüfen.
Language|语言|Idioma|Idioma|Sprache
Parameters must be a JSON object.|参数必须是 JSON 对象。|Os parâmetros devem ser um objeto JSON.|Los parámetros deben ser un objeto JSON.|Parameter müssen ein JSON-Objekt sein.
Success|成功|Sucesso|Éxito|Erfolgreich
Passed|通过|Aprovado|Aprobado|Bestanden
Failed|失败|Falhou|Falló|Fehlgeschlagen
Error|执行错误|Erro|Error|Fehler
Pending|待确认|Pendente|Pendiente|Ausstehend
Skipped|已跳过|Ignorado|Omitido|Übersprungen
Not run|未运行|Não executado|Sin ejecutar|Nicht ausgeführt
ME testnet|ME 测试网|Rede de testes ME|Red de pruebas ME|ME-Testnetz
Local demo|本地演示|Demonstração local|Demo local|Lokale Demo
Enter a test name and response path.|请输入测试名称和响应路径。|Introduza um nome e um caminho de resposta.|Introduce un nombre y una ruta de respuesta.|Testnamen und Antwortpfad eingeben.
Test saved. Open Tests to edit or rerun it.|测试已保存，可在“测试”中编辑或重跑。|Teste guardado. Abra Testes para editar ou executar novamente.|Prueba guardada. Abre Pruebas para editarla o repetirla.|Test gespeichert. Unter Tests bearbeiten oder erneut ausführen.
Test passed. Your expectation matches the response.|测试通过，响应符合预期。|Teste aprovado. A resposta corresponde ao esperado.|Prueba aprobada. La respuesta coincide con lo esperado.|Test bestanden. Die Antwort entspricht der Erwartung.
Assertion failed. Inspect the expected and actual values.|断言失败，请查看预期值与实际值。|A asserção falhou. Compare os valores esperado e real.|La aserción falló. Compara los valores esperado y real.|Prüfung fehlgeschlagen. Soll- und Istwert vergleichen.
Execution failed. Check the error in the report.|执行失败，请查看报告中的错误。|A execução falhou. Consulte o erro no relatório.|La ejecución falló. Consulta el error en el informe.|Ausführung fehlgeschlagen. Fehler im Bericht prüfen.
Test changes saved.|测试修改已保存。|Alterações guardadas.|Cambios guardados.|Teständerungen gespeichert.
Test deleted. Previous run records are retained.|测试已删除，历史运行记录保留。|Teste eliminado. O histórico foi mantido.|Prueba eliminada. Se conserva el historial.|Test gelöscht. Bisherige Ausführungen bleiben erhalten.
Demo counter reset to 7. Saved tests and history are unchanged.|演示计数器已重置为 7，测试与历史不变。|Contador reposto em 7. Testes e histórico mantidos.|Contador restablecido a 7. Se conservan pruebas e historial.|Demo-Zähler auf 7 zurückgesetzt. Tests und Verlauf bleiben erhalten.
Clipboard access was denied by the browser.|浏览器拒绝了剪贴板访问。|O navegador bloqueou o acesso à área de transferência.|El navegador bloqueó el acceso al portapapeles.|Der Browser hat den Zugriff auf die Zwischenablage verweigert.
Test name|测试名称|Nome do teste|Nombre de la prueba|Testname
Name this test|为测试命名|Dê um nome ao teste|Pon un nombre a la prueba|Test benennen
Response path|响应路径|Caminho da resposta|Ruta de respuesta|Antwortpfad
Condition|条件|Condição|Condición|Bedingung
Equals|等于|Igual a|Igual a|Ist gleich
Exists|存在|Existe|Existe|Existiert
Expected value|预期值|Valor esperado|Valor esperado|Sollwert
Valid JSON, e.g. 7 or "me-demo"|有效 JSON，例如 7 或 "me-demo"|JSON válido, por exemplo 7 ou "me-demo"|JSON válido, por ejemplo 7 o "me-demo"|Gültiges JSON, z. B. 7 oder "me-demo"
Skip to workspace|跳到工作区|Ir para o espaço de trabalho|Ir al espacio de trabajo|Zum Arbeitsbereich springen
Developer workspace|开发者工作台|Espaço de desenvolvimento|Espacio de desarrollo|Entwicklungsumgebung
Local workspace|本地工作区|Espaço de trabalho local|Espacio de trabajo local|Lokaler Arbeitsbereich
Personal project|个人项目|Projeto pessoal|Proyecto personal|Persönliches Projekt
LOCAL|本地|LOCAL|LOCAL|LOKAL
Workspace|工作区|Espaço de trabalho|Espacio de trabajo|Arbeitsbereich
Workspace navigation|工作区导航|Navegação do espaço de trabalho|Navegación del espacio de trabajo|Arbeitsbereichsnavigation
Workbench|工作台|Bancada|Banco de trabajo|Werkbank
Tests|测试|Testes|Pruebas|Tests
Operations|操作|Operações|Operaciones|Operationen
ME queries & local demo|ME 查询与本地演示|Consultas ME e demo local|Consultas ME y demo local|ME-Abfragen und lokale Demo
From request to regression test.|从请求到回归测试。|Do pedido ao teste de regressão.|De la solicitud a la prueba de regresión.|Von der Anfrage zum Regressionstest.
Run an operation. Save what should happen. Check it again.|执行操作，保存预期，再次检查。|Execute uma operação. Guarde o esperado. Verifique novamente.|Ejecuta una operación. Guarda lo esperado. Compruébalo de nuevo.|Operation ausführen. Erwartung speichern. Erneut prüfen.
Read the quick guide|阅读快速指南|Ler o guia rápido|Leer la guía rápida|Kurzanleitung lesen
Read-only · mechain_400-1|只读 · mechain_400-1|Só leitura · mechain_400-1|Solo lectura · mechain_400-1|Nur lesend · mechain_400-1
Simulated counter|模拟计数器|Contador simulado|Contador simulado|Simulierter Zähler
Phase 01|第一阶段|Fase 01|Fase 01|Phase 01
Local API ready|本地 API 就绪|API local pronta|API local lista|Lokale API bereit
API disconnected|API 未连接|API desligada|API desconectada|API nicht verbunden
Quick guide|快速指南|Guia rápido|Guía rápida|Kurzanleitung
BUILD · INSPECT · VERIFY|开发 · 检查 · 验证|CRIAR · INSPECIONAR · VERIFICAR|CREAR · INSPECCIONAR · VERIFICAR|ENTWICKELN · PRÜFEN · VERIFIZIEREN
Preview|预览版|Prévia|Vista previa|Vorschau
A working request is the beginning of a reliable test.|将一次成功请求变成可重复的测试。|Um pedido funcional é o início de um teste fiável.|Una solicitud correcta es el inicio de una prueba fiable.|Eine funktionierende Anfrage ist der Anfang eines zuverlässigen Tests.
Your expectations, saved. Run them again whenever things change.|保存你的预期，在发生变化后重新验证。|Expectativas guardadas. Execute novamente quando algo mudar.|Expectativas guardadas. Repítelas cuando algo cambie.|Erwartungen speichern und nach Änderungen erneut prüfen.
ME testnet · read-only.|ME 测试网 · 只读。|Rede de testes ME · só leitura.|Red de pruebas ME · solo lectura.|ME-Testnetz · nur lesend.
Queries use official nodes and verify mechain_400-1. No wallet or transaction signing.|查询官方节点并验证 mechain_400-1；不涉及钱包或交易签名。|As consultas usam nós oficiais e verificam mechain_400-1. Sem carteira ou assinatura de transações.|Las consultas usan nodos oficiales y verifican mechain_400-1. Sin cartera ni firma de transacciones.|Abfragen nutzen offizielle Knoten und prüfen mechain_400-1. Keine Wallet oder Transaktionssignierung.
Demo environment.|演示环境。|Ambiente de demonstração.|Entorno de demostración.|Demo-Umgebung.
Operations run on a local simulator. No ME Network transactions are sent.|操作在本地模拟器执行，不发送 ME 链上交易。|As operações usam um simulador local. Não são enviadas transações à ME Network.|Las operaciones usan un simulador local. No se envían transacciones a ME Network.|Operationen laufen im lokalen Simulator. Es werden keine ME-Transaktionen gesendet.
TESTNET|测试网|TESTES|PRUEBAS|TESTNETZ
SIMULATED|模拟|SIMULADO|SIMULADO|SIMULIERT
Dismiss error or retry connection|关闭错误或重试连接|Fechar erro ou tentar ligação novamente|Cerrar error o reintentar conexión|Fehler schließen oder Verbindung wiederholen
Official RPC query|官方 RPC 查询|Consulta RPC oficial|Consulta RPC oficial|Offizielle RPC-Abfrage
Local execution|本地执行|Execução local|Ejecución local|Lokale Ausführung
Request editor|请求编辑器|Editor de pedidos|Editor de solicitudes|Anfrageeditor
Request|请求|Pedido|Solicitud|Anfrage
Request view|请求视图|Vista do pedido|Vista de solicitud|Anfrageansicht
Parameters|参数|Parâmetros|Parámetros|Parameter
Reference|参考|Referência|Referencia|Referenz
Request body|请求体|Corpo do pedido|Cuerpo de la solicitud|Anfrageinhalt
Format JSON|格式化 JSON|Formatar JSON|Formatear JSON|JSON formatieren
Request parameters JSON|请求参数 JSON|Parâmetros do pedido em JSON|Parámetros de solicitud en JSON|Anfrageparameter als JSON
Operation|操作|Operação|Operación|Operation
value: non-negative safe integer|value：非负安全整数|value: inteiro seguro não negativo|value: entero seguro no negativo|value: nicht negative sichere Ganzzahl
height: positive integer string; omit for latest|height：正整数字符串，省略则查询最新区块|height: inteiro positivo como texto; omita para o mais recente|height: entero positivo como texto; omítelo para el más reciente|height: positive Ganzzahl als Zeichenfolge; weglassen für neuesten Block
Empty JSON object {}|空 JSON 对象 {}|Objeto JSON vazio {}|Objeto JSON vacío {}|Leeres JSON-Objekt {}
Execution|执行|Execução|Ejecución|Ausführung
Official ME testnet, read-only|官方 ME 测试网，只读|Rede de testes ME oficial, só leitura|Red de pruebas ME oficial, solo lectura|Offizielles ME-Testnetz, nur lesend
Local simulator only|仅本地模拟器|Apenas simulador local|Solo simulador local|Nur lokaler Simulator
Writes local demo state only.|仅修改本地演示状态。|Altera apenas o estado da demo local.|Solo modifica el estado de la demo local.|Ändert nur den lokalen Demo-Zustand.
Queries the official ME testnet. No signature needed.|查询官方 ME 测试网，无需签名。|Consulta a rede de testes ME oficial. Sem assinatura.|Consulta la red de pruebas ME oficial. No requiere firma.|Fragt das offizielle ME-Testnetz ab. Keine Signatur erforderlich.
Read-only operation. No signature needed.|只读操作，无需签名。|Operação só de leitura. Sem assinatura.|Operación de solo lectura. No requiere firma.|Leseoperation. Keine Signatur erforderlich.
Run operation|执行操作|Executar operação|Ejecutar operación|Operation ausführen
Operation response|操作响应|Resposta da operação|Respuesta de la operación|Operationsantwort
Response|响应|Resposta|Respuesta|Antwort
Executing…|执行中…|A executar…|Ejecutando…|Wird ausgeführt…
Waiting for a request|等待请求|A aguardar um pedido|Esperando una solicitud|Wartet auf eine Anfrage
Response view|响应视图|Vista da resposta|Vista de respuesta|Antwortansicht
History|历史|Histórico|Historial|Verlauf
Copy response|复制响应|Copiar resposta|Copiar respuesta|Antwort kopieren
No requests yet|暂无请求|Ainda sem pedidos|Aún no hay solicitudes|Noch keine Anfragen
Executed operations will appear here.|执行记录会显示在这里。|As operações executadas aparecem aqui.|Las operaciones ejecutadas aparecerán aquí.|Ausgeführte Operationen erscheinen hier.
Running your operation|正在执行操作|A executar a operação|Ejecutando la operación|Operation wird ausgeführt
Ready when you are|准备就绪|Tudo pronto|Todo listo|Bereit
Waiting for the query response.|等待查询响应。|A aguardar a resposta da consulta.|Esperando la respuesta de la consulta.|Wartet auf die Abfrageantwort.
Run an operation to inspect its response, then save it as a repeatable test.|执行操作查看响应，然后保存为可重复测试。|Execute uma operação, inspecione a resposta e guarde um teste repetível.|Ejecuta una operación, revisa la respuesta y guarda una prueba repetible.|Operation ausführen, Antwort prüfen und als wiederholbaren Test speichern.
to run an operation|执行操作|para executar uma operação|para ejecutar una operación|zum Ausführen einer Operation
Results stay on your machine|结果保存在本机|Os resultados ficam neste computador|Los resultados se guardan en este equipo|Ergebnisse bleiben auf diesem Gerät
Save as Test|保存为测试|Guardar como teste|Guardar como prueba|Als Test speichern
Testing workflow|测试流程|Fluxo de testes|Flujo de pruebas|Testablauf
Execute an operation|执行一次操作|Executar uma operação|Ejecutar una operación|Operation ausführen
Start with a query or a local write.|从查询或本地写入开始。|Comece com uma consulta ou escrita local.|Empieza con una consulta o escritura local.|Mit einer Abfrage oder lokalem Schreiben beginnen.
Save an expectation|保存预期|Guardar uma expectativa|Guardar una expectativa|Erwartung speichern
Choose a response field and its value.|选择响应字段及其预期值。|Escolha um campo da resposta e o seu valor.|Elige un campo de respuesta y su valor.|Antwortfeld und dessen Wert auswählen.
Run it again|再次运行|Executar novamente|Ejecutar de nuevo|Erneut ausführen
See exactly what passed or changed.|查看通过项或发生的变化。|Veja o que passou ou mudou.|Comprueba qué pasó o cambió.|Bestandene Prüfungen und Änderungen sehen.
saved tests in this workspace|个已保存测试|testes guardados neste espaço|pruebas guardadas en este espacio|gespeicherte Tests in diesem Arbeitsbereich
Open tests|打开测试|Abrir testes|Abrir pruebas|Tests öffnen
saved tests|个已保存测试|testes guardados|pruebas guardadas|gespeicherte Tests
passing|个通过|aprovados|aprobadas|bestanden
based on latest runs|按最近一次运行统计|com base nas últimas execuções|según las últimas ejecuciones|laut letzter Ausführung
Filter tests|筛选测试|Filtrar testes|Filtrar pruebas|Tests filtern
Filter tests…|筛选测试…|Filtrar testes…|Filtrar pruebas…|Tests filtern…
Saved tests|已保存测试|Testes guardados|Pruebas guardadas|Gespeicherte Tests
Collection|集合|Coleção|Colección|Sammlung
Saved operations|已保存操作|Operações guardadas|Operaciones guardadas|Gespeicherte Operationen
Your first test starts in Workbench|在工作台创建第一个测试|Crie o primeiro teste na Bancada|Crea tu primera prueba en el banco de trabajo|Ersten Test in der Werkbank erstellen
Execute an operation, then select Save as Test.|执行操作，然后选择“保存为测试”。|Execute uma operação e selecione Guardar como teste.|Ejecuta una operación y selecciona Guardar como prueba.|Operation ausführen und Als Test speichern wählen.
Open workbench|打开工作台|Abrir bancada|Abrir banco de trabajo|Werkbank öffnen
No tests match this filter.|没有匹配的测试。|Nenhum teste corresponde ao filtro.|Ninguna prueba coincide con el filtro.|Keine Tests entsprechen diesem Filter.
Create tests from a Workbench response.|从工作台响应创建测试。|Crie testes a partir de uma resposta da Bancada.|Crea pruebas a partir de una respuesta del banco de trabajo.|Tests aus einer Werkbank-Antwort erstellen.
Test editor|测试编辑器|Editor de testes|Editor de pruebas|Testeditor
Test configuration|测试配置|Configuração do teste|Configuración de la prueba|Testkonfiguration
Delete selected test|删除选中测试|Eliminar teste selecionado|Eliminar prueba seleccionada|Ausgewählten Test löschen
Assertions evaluate the actual response from each run.|断言检查每次运行的实际响应。|As asserções avaliam a resposta real de cada execução.|Las aserciones evalúan la respuesta real de cada ejecución.|Prüfungen werten die tatsächliche Antwort jeder Ausführung aus.
Save changes|保存修改|Guardar alterações|Guardar cambios|Änderungen speichern
Save & run test|保存并运行测试|Guardar e executar teste|Guardar y ejecutar prueba|Speichern und testen
Run test|运行测试|Executar teste|Ejecutar prueba|Test ausführen
Latest result|最近结果|Último resultado|Último resultado|Letztes Ergebnis
Expected|预期|Esperado|Esperado|Erwartet
condition|条件|condição|condición|Bedingung
value|值|valor|valor|Wert
Path exists|路径存在|O caminho existe|La ruta existe|Pfad existiert
Actual value|实际值|Valor real|Valor real|Istwert
Recorded assertion:|本次运行的断言：|Asserção registada:|Aserción registrada:|Aufgezeichnete Prüfung:
· Run again to test your changes.|· 重新运行以验证修改。|· Execute novamente para verificar as alterações.|· Ejecuta de nuevo para comprobar los cambios.|· Änderungen durch erneute Ausführung prüfen.
Inspect execution response|查看执行响应|Inspecionar resposta da execução|Inspeccionar respuesta de ejecución|Ausführungsantwort prüfen
No run recorded yet.|暂无运行记录。|Ainda sem execuções registadas.|Aún no hay ejecuciones registradas.|Noch keine Ausführung aufgezeichnet.
Run this test to check its expectation.|运行测试以检查预期。|Execute este teste para verificar a expectativa.|Ejecuta esta prueba para comprobar la expectativa.|Test ausführen, um die Erwartung zu prüfen.
Select a test|选择一个测试|Selecionar um teste|Seleccionar una prueba|Test auswählen
Choose a saved test to edit its expectation and run it.|选择已保存测试，编辑预期并运行。|Escolha um teste guardado para editar e executar.|Elige una prueba guardada para editarla y ejecutarla.|Gespeicherten Test zum Bearbeiten und Ausführen auswählen.
Test a real query.|测试真实查询。|Teste uma consulta real.|Prueba una consulta real.|Echte Abfrage testen.
Keep the chain ID expectation stable, or pin a block height before asserting its hash. Changing an expectation demonstrates assertion failure, not an application regression.|检查链标识，或固定区块高度后检查哈希。修改预期可以演示断言失败，但不代表应用发生回归。|Verifique o ID da cadeia ou fixe a altura antes de verificar o hash. Mudar a expectativa demonstra uma falha de asserção, não uma regressão da aplicação.|Comprueba el ID de cadena o fija la altura antes de verificar el hash. Cambiar la expectativa demuestra un fallo de aserción, no una regresión de la aplicación.|Chain-ID prüfen oder Blockhöhe vor der Hash-Prüfung festlegen. Eine geänderte Erwartung demonstriert einen Prüfungsfehler, keine Anwendungsregression.
Try a regression.|试试回归检查。|Experimente uma regressão.|Prueba una regresión.|Regression ausprobieren.
Set the counter to 8 in Workbench, then rerun the starter counter test. Its expected value is 7.|在工作台将计数器设为 8，再重跑初始测试；预期值为 7。|Defina o contador como 8 na Bancada e execute o teste inicial, que espera 7.|Pon el contador en 8 y repite la prueba inicial, que espera 7.|Zähler in der Werkbank auf 8 setzen und Starttest erneut ausführen. Erwartet wird 7.
Execution log|执行日志|Registo de execução|Registro de ejecución|Ausführungsprotokoll
ME read-only adapter|ME 只读适配器|Adaptador ME só de leitura|Adaptador ME de solo lectura|ME-Leseadapter
Demo adapter|演示适配器|Adaptador de demonstração|Adaptador de demostración|Demo-Adapter
Local storage|本地存储|Armazenamento local|Almacenamiento local|Lokaler Speicher
No live transactions|不发送链上交易|Sem transações reais|Sin transacciones reales|Keine echten Transaktionen
Local execution log|本地执行日志|Registo de execução local|Registro de ejecución local|Lokales Ausführungsprotokoll
Close execution log|关闭执行日志|Fechar registo de execução|Cerrar registro de ejecución|Ausführungsprotokoll schließen
No operations executed. Run your first request in Workbench.|暂无执行记录，请在工作台执行请求。|Sem operações executadas. Execute o primeiro pedido na Bancada.|Sin operaciones ejecutadas. Ejecuta tu primera solicitud.|Noch keine Operationen ausgeführt. Erste Anfrage in der Werkbank starten.
Keep this operation and define what a successful response should contain.|保存操作，并定义成功响应应包含的内容。|Guarde esta operação e defina o conteúdo esperado da resposta.|Guarda esta operación y define el contenido esperado de la respuesta.|Operation speichern und den erwarteten Antwortinhalt festlegen.
Cancel|取消|Cancelar|Cancelar|Abbrechen
Save test|保存测试|Guardar teste|Guardar prueba|Test speichern
Development environment|开发环境|Ambiente de desenvolvimento|Entorno de desarrollo|Entwicklungsumgebung
ME queries verify the official testnet chain ID. Local demo operations remain simulated.|ME 查询验证官方测试网链标识，本地演示操作仍为模拟。|As consultas ME verificam o ID da rede oficial. As operações locais continuam simuladas.|Las consultas ME verifican el ID de la red oficial. Las operaciones locales siguen simuladas.|ME-Abfragen prüfen die offizielle Testnetz-Chain-ID. Lokale Demo-Operationen bleiben simuliert.
Adapter|适配器|Adaptador|Adaptador|Adapter
Network mode|网络模式|Modo de rede|Modo de red|Netzwerkmodus
Last successful ME query|最近一次成功 ME 查询|Última consulta ME bem-sucedida|Última consulta ME correcta|Letzte erfolgreiche ME-Abfrage
Not yet verified|尚未验证|Ainda não verificado|Aún sin verificar|Noch nicht verifiziert
Expected chain ID|预期链标识|ID de cadeia esperado|ID de cadena esperado|Erwartete Chain-ID
Current counter value|当前计数器值|Valor atual do contador|Valor actual del contador|Aktueller Zählerwert
Official RPC|官方 RPC|RPC oficial|RPC oficial|Offizieller RPC
Storage|存储|Armazenamento|Almacenamiento|Speicher
Each query verifies the chain ID. Last successful query is historical evidence, not a live connection guarantee. No signing or balance query is enabled.|每次查询都会验证链标识。最近成功查询只是历史记录，不保证当前连通；签名和余额查询尚未启用。|Cada consulta verifica o ID da cadeia. O último sucesso não garante ligação atual. Assinaturas e consultas de saldo não estão ativas.|Cada consulta verifica el ID de cadena. El último éxito no garantiza conexión actual. Firmas y consultas de saldo no están habilitadas.|Jede Abfrage prüft die Chain-ID. Der letzte Erfolg garantiert keine aktuelle Verbindung. Signierung und Guthabenabfragen sind nicht aktiviert.
Changes persist on this machine. Resetting restores the counter to 7 without deleting tests or history.|修改保存在本机；重置将计数器恢复为 7，不删除测试或历史。|As alterações ficam neste computador. A reposição restaura 7 sem apagar testes ou histórico.|Los cambios se guardan en este equipo. Restablecer devuelve el contador a 7 sin borrar pruebas ni historial.|Änderungen bleiben auf diesem Gerät. Zurücksetzen stellt 7 wieder her, ohne Tests oder Verlauf zu löschen.
Reset demo counter|重置演示计数器|Repor contador de demonstração|Restablecer contador de demo|Demo-Zähler zurücksetzen
Done|完成|Concluído|Listo|Fertig
Your first repeatable test|第一个可重复测试|O primeiro teste repetível|Tu primera prueba repetible|Erster wiederholbarer Test
A short walkthrough of the phase-one demo.|第一阶段演示的简明操作指南。|Guia breve da demonstração inicial.|Guía breve de la demo inicial.|Kurzanleitung zur ersten Demo.
Read the counter|读取计数器|Ler o contador|Leer el contador|Zähler lesen
Select counter.get and run the operation. The initial demo value is 7.|选择 counter.get 并执行，初始演示值为 7。|Selecione counter.get e execute. O valor inicial é 7.|Selecciona counter.get y ejecuta. El valor inicial es 7.|counter.get auswählen und ausführen. Der Anfangswert ist 7.
Save your expectation|保存你的预期|Guardar a expectativa|Guardar la expectativa|Erwartung speichern
Select Save as Test. Keep result.value equal to 7, then save.|选择“保存为测试”，保留 result.value 等于 7，再保存。|Selecione Guardar como teste. Mantenha result.value igual a 7 e guarde.|Selecciona Guardar como prueba. Mantén result.value igual a 7 y guarda.|Als Test speichern wählen. result.value gleich 7 belassen und speichern.
Change the state|修改状态|Alterar o estado|Cambiar el estado|Zustand ändern
Select counter.set, change value to 8, and run the operation.|选择 counter.set，将 value 改为 8 并执行。|Selecione counter.set, mude value para 8 e execute.|Selecciona counter.set, cambia value a 8 y ejecuta.|counter.set auswählen, value auf 8 setzen und ausführen.
Catch the change|发现变化|Detetar a alteração|Detectar el cambio|Änderung erkennen
Open Tests and run the saved test. Compare expected 7 with actual 8. Reset the demo counter to make it pass again.|打开“测试”并运行，比较预期 7 和实际 8。重置演示计数器后可再次通过。|Abra Testes e execute. Compare o esperado 7 com o real 8. Reponha o contador para voltar a aprovar.|Abre Pruebas y ejecuta. Compara el esperado 7 con el real 8. Restablece el contador para volver a aprobar.|Tests öffnen und ausführen. Sollwert 7 mit Istwert 8 vergleichen. Nach Zurücksetzen besteht der Test wieder.
Start in workspace|进入工作区|Abrir espaço de trabalho|Abrir espacio de trabajo|Arbeitsbereich öffnen
Delete this test?|删除这个测试？|Eliminar este teste?|¿Eliminar esta prueba?|Diesen Test löschen?
This test|此测试|Este teste|Esta prueba|Dieser Test
Keep test|保留测试|Manter teste|Conservar prueba|Test behalten
Delete test|删除测试|Eliminar teste|Eliminar prueba|Test löschen
Dismiss notification|关闭通知|Fechar notificação|Cerrar notificación|Benachrichtigung schließen
Close dialog|关闭对话框|Fechar diálogo|Cerrar diálogo|Dialog schließen
Assertion passed.|断言通过。|Asserção aprovada.|Aserción aprobada.|Prüfung bestanden.
Request failed.|请求失败。|O pedido falhou.|La solicitud falló.|Anfrage fehlgeschlagen.
The local API is unavailable. Start both services with npm run dev.|本地 API 不可用，请用 npm run dev 启动两个服务。|A API local está indisponível. Inicie ambos os serviços com npm run dev.|La API local no está disponible. Inicia ambos servicios con npm run dev.|Lokale API nicht verfügbar. Beide Dienste mit npm run dev starten.
Completed at {time}|完成于 {time}|Concluído às {time}|Completado a las {time}|Abgeschlossen um {time}
Delete confirmation|将删除“{name}”，历史执行记录仍会保留。|“{name}” será eliminado. O histórico será mantido.|Se eliminará “{name}”. Se conservará el historial.|„{name}“ wird gelöscht. Bisherige Ausführungen bleiben erhalten.
Assertion mismatch|路径“{path}”的值与预期不符。|O valor em “{path}” não corresponde ao esperado.|El valor en “{path}” no coincide con lo esperado.|Der Wert unter „{path}“ entspricht nicht der Erwartung.
Missing response path|路径“{path}”不存在。|O caminho “{path}” não existe.|La ruta “{path}” no existe.|Pfad „{path}“ existiert nicht.
Read counter|读取计数器|Ler contador|Leer contador|Zähler lesen
Update counter|修改计数器|Atualizar contador|Actualizar contador|Zähler ändern
Network information|网络信息|Informações da rede|Información de red|Netzwerkinformationen
ME testnet status|ME 测试网状态|Estado da rede de testes ME|Estado de la red de pruebas ME|ME-Testnetzstatus
ME testnet block|ME 测试网区块|Bloco da rede de testes ME|Bloque de la red de pruebas ME|ME-Testnetzblock
Read the current value from the local demo counter.|读取本地演示计数器的当前值。|Leia o valor atual do contador local.|Lee el valor actual del contador local.|Aktuellen Wert des lokalen Demo-Zählers lesen.
Set a value in the local demo. This does not send a blockchain transaction.|修改本地演示值，不发送链上交易。|Defina um valor na demo local. Não envia transações.|Establece un valor en la demo local. No envía transacciones.|Lokalen Demo-Wert setzen. Sendet keine Blockchain-Transaktion.
Inspect the local simulator metadata. No ME node is connected.|查看本地模拟器信息，此操作不连接 ME 节点。|Inspecione os metadados locais. Não liga a um nó ME.|Inspecciona los metadatos locales. No conecta a un nodo ME.|Lokale Simulator-Metadaten prüfen. Verbindet sich nicht mit einem ME-Knoten.
Query the official ME testnet node. result.value is the verified chain ID; height changes as blocks are produced.|查询官方 ME 测试网节点。result.value 为已验证链标识；height 随出块变化。|Consulte o nó oficial ME. result.value é o ID verificado; height muda com os blocos.|Consulta el nodo oficial ME. result.value es el ID verificado; height cambia con los bloques.|Offiziellen ME-Testnetzknoten abfragen. result.value ist die geprüfte Chain-ID; height ändert sich mit neuen Blöcken.
Read a block from the official ME testnet. Pin height for a repeatable hash assertion.|读取官方 ME 测试网区块，固定 height 可重复检查哈希。|Leia um bloco da rede ME. Fixe height para verificar o hash repetidamente.|Lee un bloque de la red ME. Fija height para verificar su hash repetidamente.|Block aus dem ME-Testnetz lesen. height für wiederholbare Hash-Prüfungen festlegen.
`;

export const locales = ['en', 'zh-CN', 'pt', 'es', 'de'] as const;
export type Locale = (typeof locales)[number];
export const languageNames: Record<Locale, string> = {
  en: 'English',
  'zh-CN': '简体中文',
  pt: 'Português',
  es: 'Español',
  de: 'Deutsch',
};
export const catalogs = Object.fromEntries(locales.map((locale) => [locale, {}])) as Record<
  Locale,
  Record<string, string>
>;
for (const row of rows.trim().split('\n')) {
  const values = row.split('|');
  if (values.length !== 5 || values.some((value) => !value))
    throw new Error(`Invalid translation row: ${values[0]}`);
  locales.forEach((locale, index) => {
    catalogs[locale][values[0]] = values[index];
  });
}
catalogs.en['Delete confirmation'] =
  '“{name}” will be removed. Previous execution records will be retained.';
catalogs.en['Assertion mismatch'] = 'Value at "{path}" does not match the expectation.';
catalogs.en['Missing response path'] = 'Path "{path}" does not exist.';
