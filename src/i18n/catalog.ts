// English phrase keys keep the source readable. One row: English | 简体中文 | Português | Español | Deutsch.
const rows = `
Connect your workspace|连接你的工作台|Ligue o seu espaço de trabalho|Conecta tu espacio de trabajo|Arbeitsbereich verbinden
Run saved tests and read reports from your workspace server.|连接工作台服务器，运行已保存的测试并查看报告。|Execute testes guardados e consulte relatórios no seu servidor.|Ejecuta pruebas guardadas y consulta informes de tu servidor.|Gespeicherte Tests ausführen und Berichte vom Arbeitsbereich-Server lesen.
Workspace server|工作台服务器|Servidor do espaço de trabalho|Servidor del espacio de trabajo|Arbeitsbereich-Server
Workspace access token|工作台访问令牌|Token de acesso|Token de acceso|Zugriffstoken
Use a server you trust. The access token stays in memory and is cleared when the app restarts or you disconnect.|请使用可信的服务器。访问令牌仅保存在内存中，重启应用或断开连接后清除。|Use um servidor de confiança. O token fica na memória e é apagado ao reiniciar ou desligar.|Usa un servidor de confianza. El token queda en memoria y se borra al reiniciar o desconectar.|Verwenden Sie einen vertrauenswürdigen Server. Das Token bleibt im Arbeitsspeicher und wird beim Neustart oder Trennen gelöscht.
No server yet? The desktop preview still works. A hosted workspace is required for this app.|还没有服务器？仍可使用电脑端预览。此 App 需要可访问的工作台服务器。|Ainda sem servidor? A pré-visualização no computador continua disponível. Esta app requer um servidor acessível.|¿Aún sin servidor? La vista previa de escritorio sigue disponible. Esta app necesita un servidor accesible.|Noch kein Server? Die Desktop-Vorschau funktioniert weiterhin. Diese App benötigt einen erreichbaren Arbeitsbereich-Server.
Connect workspace|连接工作台|Ligar espaço de trabalho|Conectar espacio de trabajo|Arbeitsbereich verbinden
Connecting…|连接中…|A ligar…|Conectando…|Verbindung wird hergestellt…
Disconnect|断开连接|Desligar|Desconectar|Trennen
Enter a valid HTTPS server address.|请输入有效的 HTTPS 服务器地址。|Introduza um endereço de servidor HTTPS válido.|Introduce una dirección de servidor HTTPS válida.|Geben Sie eine gültige HTTPS-Serveradresse ein.
Enter the workspace access token supplied by the server owner.|请输入服务器所有者提供的工作台访问令牌。|Introduza o token fornecido pelo proprietário do servidor.|Introduce el token facilitado por el propietario del servidor.|Geben Sie das vom Serverbetreiber bereitgestellte Zugriffstoken ein.
The workspace access token was rejected.|工作台访问令牌被拒绝。|O token de acesso foi rejeitado.|El token de acceso fue rechazado.|Das Zugriffstoken wurde abgelehnt.
This server did not return a ME Workbench health response.|此服务器未返回有效的 ME Workbench 状态响应。|Este servidor não devolveu uma resposta de estado ME Workbench.|Este servidor no devolvió una respuesta de estado de ME Workbench.|Der Server hat keine gültige ME-Workbench-Statusantwort geliefert.
Connect to your workspace server first.|请先连接工作台服务器。|Ligue-se primeiro ao servidor.|Conecta primero con tu servidor.|Verbinden Sie sich zuerst mit dem Arbeitsbereich-Server.
Could not connect to the workspace server.|无法连接工作台服务器。|Não foi possível ligar ao servidor.|No se pudo conectar con el servidor.|Verbindung zum Arbeitsbereich-Server fehlgeschlagen.
Test definition ready to save or share.|测试定义已准备好，可保存或分享。|Definição de teste pronta a guardar ou partilhar.|Definición de prueba lista para guardar o compartir.|Testdefinition zum Speichern oder Teilen bereit.
Read a contract|读取合约|Consultar contrato|Consultar contrato|Vertrag abfragen
ME EVM testnet|ME EVM 测试网|Rede de teste ME EVM|Red de prueba ME EVM|ME-EVM-Testnetz
ME EVM testnet · read-only.|ME EVM 测试网 · 只读。|ME EVM · Só leitura.|ME EVM · Solo lectura.|ME EVM · Nur lesend.
Queries verify EVM chain ID 400. No signing or transactions.|查询验证 EVM 链 ID 400，不签名或发送交易。|Verifica a rede EVM 400. Sem assinaturas ou transações.|Verifica la red EVM 400. Sin firmas ni transacciones.|Prüft EVM-Netzwerk 400. Keine Signaturen oder Transaktionen.
Read-only · EVM 400|只读 · EVM 400|Só leitura · EVM 400|Solo lectura · EVM 400|Nur lesend · EVM 400
Contract query|合约查询|Consulta de contrato|Consulta de contrato|Vertragsabfrage
Read a deployed contract|读取已部署合约|Consultar contrato implantado|Consultar contrato desplegado|Bereitgestellten Vertrag abfragen
ME EVM testnet · chain ID 400. Reading needs no wallet or test tokens. An ABI alone does not deploy a contract.|ME EVM 测试网 · 链 ID 400。查询无需钱包或测试币；导入 ABI 不会部署合约。|ME EVM · Rede 400. Leitura sem carteira ou tokens. Importar ABI não implanta contratos.|ME EVM · Red 400. Lectura sin cartera ni tokens. Importar ABI no despliega contratos.|ME EVM · Netzwerk 400. Lesen ohne Wallet oder Token. ABI-Import stellt keinen Vertrag bereit.
ABI file|ABI 文件|Ficheiro ABI|Archivo ABI|ABI-Datei
Contract ABI|合约 ABI|ABI do contrato|ABI del contrato|Vertrags-ABI
Load ABI|加载 ABI|Carregar ABI|Cargar ABI|ABI laden
Use ERC20 read methods|使用 ERC20 查询接口|Usar consultas ERC20|Usar consultas ERC20|ERC20-Lesemethoden nutzen
Contract address|合约地址|Endereço do contrato|Dirección del contrato|Vertragsadresse
Contract|合约|Contrato|Contrato|Vertrag
Contracts|合约|Contratos|Contratos|Verträge
Failure|失败|Falha|Fallo|Fehler
Assertion failed|断言失败|Asserção falhou|Aserción fallida|Prüfung fehlgeschlagen
Execution failed|执行失败|Execução falhou|Ejecución fallida|Ausführung fehlgeschlagen
Update the expectation or inspect the response.|更新预期值，或检查响应。|Atualize a expectativa ou inspecione a resposta.|Actualiza la expectativa o revisa la respuesta.|Erwartung aktualisieren oder Antwort prüfen.
Check the signer and contract conditions.|检查签名账户与合约条件。|Verifique a conta de assinatura e as condições do contrato.|Revisa la cuenta de firma y las condiciones del contrato.|Signierkonto und Vertragsbedingungen prüfen.
Retry or inspect the node error.|重试或检查节点错误。|Tente novamente ou inspecione o erro do nó.|Reintenta o revisa el error del nodo.|Erneut versuchen oder Knotenfehler prüfen.
Executed as|执行账户|Executado como|Ejecutado como|Ausgeführt als
Add contract|添加合约|Adicionar contrato|Añadir contrato|Vertrag hinzufügen
No methods.|没有方法。|Sem métodos.|Sin métodos.|Keine Methoden.
Loading methods…|加载方法…|A carregar métodos…|Cargando métodos…|Methoden werden geladen…
Import contract|导入合约|Importar contrato|Importar contrato|Vertrag importieren
Use sample Counter|使用示例 Counter|Usar Counter de exemplo|Usar Counter de ejemplo|Beispiel-Counter verwenden
Sample contract added.|示例合约已添加。|Contrato de exemplo adicionado.|Contrato de ejemplo añadido.|Beispielvertrag hinzugefügt.
Edit contract|编辑合约|Editar contrato|Editar contrato|Vertrag bearbeiten
Delete contract?|删除合约？|Eliminar contrato?|¿Eliminar contrato?|Vertrag löschen?
Delete contract|删除合约|Eliminar contrato|Eliminar contrato|Vertrag löschen
Name|名称|Nome|Nombre|Name
ABI must contain a function.|ABI 必须包含函数。|A ABI deve conter uma função.|La ABI debe contener una función.|Die ABI muss eine Funktion enthalten.
No contracts yet.|还没有合约。|Ainda não há contratos.|Aún no hay contratos.|Noch keine Verträge.
Saved contract|已保存合约|Contrato guardado|Contrato guardado|Gespeicherter Vertrag
Paste ABI|粘贴 ABI|Colar ABI|Pegar ABI|ABI einfügen
Save contract|保存合约|Guardar contrato|Guardar contrato|Vertrag speichern
Deleting…|删除中…|A eliminar…|Eliminando…|Wird gelöscht…
Delete|删除|Eliminar|Eliminar|Löschen
Edit|编辑|Editar|Editar|Bearbeiten
Write contract|写入合约|Escrever contrato|Escribir contrato|Vertrag schreiben
Only view and pure methods are listed for reads. Writes use nonpayable or payable methods and are signed by the server test account.|只读模式仅列出 view/pure 方法；写入使用 nonpayable/payable 方法，由服务端测试账户签名。|Leituras listam apenas view/pure; escritas usam nonpayable/payable e são assinadas pela conta de teste do servidor.|Las lecturas solo listan view/pure; las escrituras usan nonpayable/payable y las firma la cuenta de prueba del servidor.|Lesen listet nur view/pure; Schreiben nutzt nonpayable/payable und wird vom Testkonto des Servers signiert.
Cannot be undone.|不可撤销。|Não pode ser anulado.|No se puede deshacer.|Kann nicht rückgängig gemacht werden.
Write + read|写入 + 读取|Escrita + leitura|Escritura + lectura|Schreiben + Lesen
On-chain|链上|On-chain|On-chain|On-chain
Adds a copy.|添加副本。|Adiciona uma cópia.|Añade una copia.|Fügt eine Kopie hinzu.
Assertion|断言|Asserção|Aserción|Prüfung
No executions.|暂无执行记录。|Sem execuções.|Sin ejecuciones.|Keine Ausführungen.
Guide|指南|Guia|Guía|Anleitung
No baseline.|无基线|Sem base|Sin base|Keine Basis
Saves this request.|保存此请求。|Guarda este pedido.|Guarda esta solicitud.|Speichert diese Anfrage.
Desktop preview available.|桌面版可用。|Pré-visualização no computador disponível.|Vista previa de escritorio disponible.|Desktop-Vorschau verfügbar.
Rerun to finish|重跑以完成|Execute novamente para concluir|Vuelve a ejecutar para terminar|Erneut ausführen zum Abschließen
Signs real transactions.|会签名真实交易。|Assina transações reais.|Firma transacciones reales.|Signiert echte Transaktionen.
Runs all steps.|运行所有步骤。|Executa todos os passos.|Ejecuta todos los pasos.|Führt alle Schritte aus.
Creates two steps.|创建两个步骤。|Cria dois passos.|Crea dos pasos.|Erstellt zwei Schritte.
Read method|查询方法|Método de leitura|Método de lectura|Lesemethode
Argument|参数|Argumento|Argumento|Argument
Block height (optional)|区块高度（选填）|Altura de bloco (opcional)|Altura del bloque (opcional)|Blockhöhe (optional)
Latest block|最新区块|Bloco mais recente|Último bloque|Neuester Block
Query contract|查询合约|Consultar contrato|Consultar contrato|Vertrag abfragen
Contract result|合约结果|Resultado do contrato|Resultado del contrato|Vertragsergebnis
Block height|区块高度|Altura de bloco|Altura del bloque|Blockhöhe
Only view and pure methods are listed. State-changing methods are unavailable.|仅列出 view 和 pure 方法，暂不支持写入。|Apenas métodos view e pure. Escrita indisponível.|Solo métodos view y pure. Escritura no disponible.|Nur view- und pure-Methoden. Schreiben nicht verfügbar.
Invalid ABI JSON.|ABI JSON 格式无效。|JSON ABI inválido.|JSON ABI no válido.|Ungültiges ABI-JSON.
ABI file must be 64 KB or smaller.|ABI 文件不得超过 64 KB。|Ficheiro ABI limitado a 64 KB.|Archivo ABI limitado a 64 KB.|ABI-Datei höchstens 64 KB.
Use an ABI array or a compiler artifact with an ABI (maximum 32 KB).|请使用 ABI 数组或含 ABI 的编译产物，ABI 最大 32 KB。|Use uma lista ABI ou artefacto com ABI de até 32 KB.|Usa una lista ABI o artefacto con ABI de hasta 32 KB.|ABI-Liste oder Artefakt mit ABI bis 32 KB verwenden.
ABI must contain a valid view or pure function with outputs.|ABI 必须包含有效的 view 或 pure 方法及返回值。|ABI deve conter função view ou pure com retorno.|ABI debe contener una función view o pure con retorno.|ABI muss gültige view- oder pure-Funktion mit Rückgabe enthalten.
Contract arguments are nested too deeply.|合约参数嵌套过深。|Argumentos demasiado aninhados.|Argumentos demasiado anidados.|Vertragsargumente zu tief verschachtelt.
Enter integer arguments as decimal strings.|整数参数请使用十进制字符串。|Use texto decimal para inteiros.|Usa cadenas decimales para enteros.|Ganzzahlen als Dezimalzeichenfolgen eingeben.
Unsupported contract query field.|不支持的合约查询字段。|Campo de consulta não suportado.|Campo de consulta no compatible.|Nicht unterstütztes Abfragefeld.
Enter a valid EVM contract address.|请输入有效的 EVM 合约地址。|Introduza endereço EVM válido.|Introduce una dirección EVM válida.|Gültige EVM-Vertragsadresse eingeben.
A saved query must contain exactly one read-only ABI function.|保存的查询必须仅包含一个只读 ABI 方法。|Uma consulta deve conter uma função ABI só de leitura.|Una consulta debe contener una función ABI de solo lectura.|Gespeicherte Abfrage muss genau eine lesende ABI-Funktion enthalten.
Select the full read-only function signature.|请选择完整的只读方法签名。|Selecione a assinatura completa de leitura.|Selecciona la firma completa de lectura.|Vollständige lesende Funktionssignatur wählen.
Contract arguments do not match the selected method.|合约参数与所选方法不匹配。|Argumentos não correspondem ao método.|Los argumentos no coinciden con el método.|Argumente passen nicht zur gewählten Methode.
Block height must be a positive decimal string, or left empty for latest.|区块高度须为正十进制整数字符串，留空查询最新区块。|Altura deve ser texto inteiro positivo; vazio usa o último bloco.|Altura debe ser una cadena entera positiva; vacío usa el último bloque.|Blockhöhe als positive Dezimalzeichenfolge; leer für neuesten Block.
Resolve step references before querying a contract.|查询合约前须解析步骤引用。|Resolva referências antes de consultar.|Resuelve las referencias antes de consultar.|Schrittverweise vor Abfrage auflösen.
Array and tuple arguments must be valid JSON.|数组和元组参数须为有效 JSON。|Listas e tuplos devem ser JSON válido.|Arrays y tuplas deben ser JSON válido.|Array- und Tupelargumente müssen gültiges JSON sein.
Expected ME EVM testnet chain ID 400.|预期 ME EVM 测试网链 ID 为 400。|Esperada rede ME EVM 400.|Se esperaba la red ME EVM 400.|ME-EVM-Testnetz mit ID 400 erwartet.
Invalid EVM RPC response.|EVM RPC 响应无效。|Resposta EVM RPC inválida.|Respuesta EVM RPC no válida.|Ungültige EVM-RPC-Antwort.
Invalid EVM block response.|EVM 区块响应无效。|Resposta de bloco EVM inválida.|Respuesta de bloque EVM no válida.|Ungültige EVM-Blockantwort.
No contract bytecode at this address and block.|该地址在指定区块上没有合约代码。|Sem código de contrato neste endereço e bloco.|Sin código de contrato en esta dirección y bloque.|Kein Vertragscode an dieser Adresse und diesem Block.
Cannot decode the contract response with this ABI.|无法使用此 ABI 解码合约响应。|Não é possível descodificar com esta ABI.|No se puede decodificar con esta ABI.|Vertragsantwort mit dieser ABI nicht dekodierbar.
Call a read-only EVM contract method on ME testnet.|调用 ME 测试网上的只读 EVM 合约方法。|Consultar método EVM na rede ME.|Consultar método EVM en la red ME.|Lesende EVM-Vertragsmethode im ME-Testnetz aufrufen.
Unexpected network check response.|网络检查响应不符合预期。|Resposta inesperada à verificação da rede.|Respuesta inesperada de la comprobación de red.|Unerwartete Antwort bei der Netzwerkprüfung.
Once verified, name and save your check. The expected network ID is filled in for you.|验证成功后，为检查命名并保存，预期网络标识已自动填好。|Após verificar, dê um nome e guarde. O identificador esperado é preenchido automaticamente.|Tras verificar, nombra y guarda la comprobación. El identificador esperado se rellena automáticamente.|Nach erfolgreicher Prüfung benennen und speichern. Die erwartete Netzwerk-ID ist bereits ausgefüllt.
Guided network check|网络检查引导|Verificação guiada da rede|Comprobación guiada de red|Geführte Netzwerkprüfung
Your first check|你的第一个检查|A sua primeira verificação|Tu primera comprobación|Deine erste Prüfung
Verify a network response, save your expectation, and check it again.|验证网络响应，保存预期，再次检查。|Verifique a resposta da rede, guarde a expectativa e verifique novamente.|Verifica la respuesta de red, guarda lo esperado y vuelve a comprobarlo.|Netzwerkantwort prüfen, Erwartung speichern und erneut prüfen.
No wallet or test tokens needed.|无需钱包或测试币。|Não precisa de carteira nem de tokens de teste.|No necesitas cartera ni tokens de prueba.|Keine Wallet oder Test-Token nötig.
Advanced workspace|高级工作台|Espaço avançado|Espacio avanzado|Erweiterter Arbeitsbereich
Edit requests, inspect JSON, and build more detailed tests.|编辑请求、查看 JSON，编写更详细的测试。|Edite pedidos, consulte JSON e crie testes mais detalhados.|Edita solicitudes, consulta JSON y crea pruebas más detalladas.|Anfragen bearbeiten, JSON ansehen und detailliertere Tests erstellen.
Check the network|检查网络|Verificar a rede|Comprobar la red|Netzwerk prüfen
Save the check|保存检查|Guardar a verificação|Guardar comprobación|Prüfung speichern
Check the ME network|检查 ME 网络|Verificar a rede ME|Comprobar la red ME|ME-Netzwerk prüfen
Ask the official node which network it serves. No wallet or JSON needed.|向官方节点确认当前网络，无需钱包或填写 JSON。|Confirme a rede no nó oficial. Sem carteira nem JSON.|Confirma la red con el nodo oficial. Sin cartera ni JSON.|Netzwerk beim offiziellen Knoten abfragen. Keine Wallet oder JSON-Eingabe nötig.
Check ME network|检查 ME 网络|Verificar rede ME|Comprobar red ME|ME-Netzwerk prüfen
Checking network…|正在检查网络…|A verificar a rede…|Comprobando la red…|Netzwerk wird geprüft…
The workspace API is disconnected. Reconnect before checking the network.|工作台服务未连接，请恢复连接后检查网络。|O serviço está desligado. Restabeleça a ligação antes de verificar a rede.|El servicio está desconectado. Reconecta antes de comprobar la red.|Arbeitsbereichsdienst nicht verbunden. Vor der Prüfung erneut verbinden.
ME testnet verified|已验证 ME 测试网|Rede de teste ME verificada|Red de prueba ME verificada|ME-Testnetz bestätigt
The node responded with the expected network ID.|节点返回了预期的网络标识。|O nó respondeu com o identificador esperado.|El nodo respondió con el identificador esperado.|Der Knoten hat die erwartete Netzwerk-ID zurückgegeben.
Network|网络|Rede|Red|Netzwerk
Settings|设置|Configurações|Ajustes|Einstellungen
Sandbox|沙盒|Sandbox|Sandbox|Sandbox
Enable sandbox operations|启用沙盒操作|Ativar operações de sandbox|Activar operaciones de sandbox|Sandbox-Operationen aktivieren
Open advanced|打开高级|Abrir avançado|Abrir avanzado|Erweitert öffnen
EVM RPC|EVM RPC|RPC EVM|RPC EVM|EVM-RPC
Hub RPC|Hub RPC|RPC do Hub|RPC del Hub|Hub-RPC
ME Hub|ME Hub|ME Hub|ME Hub|ME Hub
Writes are signed by this testnet account.|写入由该测试网账户签名。|As escritas são assinadas por esta conta de teste.|Las escrituras las firma esta cuenta de prueba.|Schreibvorgänge werden von diesem Testnet-Konto signiert.
Reported block height|节点报告的区块高度|Altura de bloco reportada|Altura de bloque indicada|Gemeldete Blockhöhe
Node sync|节点同步|Sincronização do nó|Sincronización del nodo|Knotensynchronisierung
Still syncing|仍在同步|Ainda a sincronizar|Aún sincronizando|Wird noch synchronisiert
Not catching up|未处于追赶同步状态|Sem sincronização em atraso|Sin sincronización pendiente|Kein Aufholvorgang gemeldet
Checked at|检查时间|Verificado às|Hora de comprobación|Geprüft um
This checks network identity and connectivity, not your contracts or wallet.|此检查仅验证网络标识和连接，不检查合约或钱包。|Verifica apenas a identidade e ligação da rede, não contratos ou carteira.|Solo verifica la identidad y conexión de red, no los contratos ni la cartera.|Prüft Netzwerkidentität und Verbindung, keine Verträge oder Wallet.
View raw response|查看原始响应|Ver resposta original|Ver respuesta original|Rohantwort anzeigen
Run your saved check|运行已保存的检查|Executar verificação guardada|Ejecutar comprobación guardada|Gespeicherte Prüfung ausführen
Keep this as a repeatable check|保存为可重复的检查|Guardar para verificar novamente|Guardar para repetir la comprobación|Als wiederholbare Prüfung speichern
Each run asks the node again and checks that its network ID is still mechain_400-1.|每次运行都会重新请求节点，检查网络标识仍为 mechain_400-1。|Cada execução consulta o nó e verifica se a rede continua a ser mechain_400-1.|Cada ejecución consulta el nodo y verifica que la red siga siendo mechain_400-1.|Jede Ausführung fragt den Knoten erneut ab und prüft auf mechain_400-1.
Block height changes normally, so this check does not compare block heights.|区块高度正常情况下会变化，因此本检查不比较区块高度。|A altura de bloco muda normalmente e não é comparada nesta verificação.|La altura del bloque cambia normalmente y no se compara en esta comprobación.|Die Blockhöhe ändert sich normalerweise und wird hier nicht verglichen.
Check name|检查名称|Nome da verificação|Nombre de comprobación|Name der Prüfung
ME network identity check|ME 网络标识检查|Verificação da identidade da rede ME|Comprobación de identidad de red ME|ME-Netzwerkidentität prüfen
Save network check|保存网络检查|Guardar verificação de rede|Guardar comprobación de red|Netzwerkprüfung speichern
Saving…|正在保存…|A guardar…|Guardando…|Speichern…
Complete the network check first to enable saving.|请先成功检查网络，再保存。|Verifique a rede com sucesso antes de guardar.|Comprueba la red correctamente antes de guardar.|Vor dem Speichern das Netzwerk erfolgreich prüfen.
Checking again…|正在重新检查…|A verificar novamente…|Comprobando de nuevo…|Erneute Prüfung…
Run saved check|运行已保存检查|Executar verificação guardada|Ejecutar comprobación guardada|Gespeicherte Prüfung ausführen
Open this check in Tests|在测试页打开此检查|Abrir esta verificação em Testes|Abrir esta comprobación en Pruebas|Diese Prüfung unter Tests öffnen
Check passed|检查通过|Verificação aprovada|Comprobación aprobada|Prüfung bestanden
Check failed|检查失败|Verificação falhou|Comprobación fallida|Prüfung fehlgeschlagen
Check could not complete|无法完成检查|Não foi possível concluir|No se pudo completar|Prüfung konnte nicht abgeschlossen werden
A fresh response matched the saved network ID. Your check is ready to reuse.|新的响应与保存的网络标识一致，此检查可以重复使用。|A nova resposta corresponde à rede guardada. Pode repetir esta verificação.|La nueva respuesta coincide con la red guardada. Puedes repetir esta comprobación.|Die neue Antwort stimmt mit der gespeicherten Netzwerk-ID überein. Prüfung erneut nutzbar.
The response did not match the saved expectation. Open the report to inspect the difference.|响应不符合保存的预期，请打开报告查看差异。|A resposta difere da expectativa. Abra o relatório para ver a diferença.|La respuesta no coincide con lo esperado. Abre el informe para ver la diferencia.|Antwort weicht von der Erwartung ab. Bericht öffnen, um Unterschiede zu prüfen.
No valid result was available to compare. This is an execution error, not a passed check.|未获得可比较的有效结果。这是执行错误，并非检查通过。|Sem resultado válido para comparar. É um erro de execução, não uma aprovação.|No hay un resultado válido para comparar. Es un error de ejecución, no una aprobación.|Kein gültiges Ergebnis zum Vergleich. Ausführungsfehler, keine bestandene Prüfung.
This step could not complete|此步骤未能完成|Não foi possível concluir este passo|No se pudo completar este paso|Dieser Schritt konnte nicht abgeschlossen werden
Review the details and retry this step. This attempt has not produced a passing check.|查看详情后重试，此次尝试没有产生通过的检查结果。|Consulte os detalhes e tente novamente. Esta tentativa não produziu uma aprovação.|Revisa los detalles y vuelve a intentarlo. Este intento no produjo una aprobación.|Details prüfen und erneut versuchen. Dieser Versuch hat keine bestandene Prüfung ergeben.
Technical details|技术详情|Detalhes técnicos|Detalles técnicos|Technische Details
The action completed, but the workspace list could not refresh. Reload to see saved records.|操作已完成，但工作台列表刷新失败。请重新加载查看保存的记录。|A ação terminou, mas a lista não foi atualizada. Recarregue para ver os registos.|La acción terminó, pero la lista no se actualizó. Recarga para ver los registros.|Aktion abgeschlossen, aber Liste nicht aktualisiert. Neu laden, um gespeicherte Einträge zu sehen.
Import test|导入测试|Importar teste|Importar prueba|Test importieren
Export saved test|导出已保存测试|Exportar teste guardado|Exportar prueba guardada|Gespeicherten Test exportieren
Import a test definition as a new copy. Nothing runs until you choose Run.|将测试定义导入为新副本，点击运行前不会执行。|Importe uma definição como nova cópia. Nada é executado até escolher Executar.|Importa una definición como copia nueva. No se ejecuta hasta pulsar Ejecutar.|Testdefinition als neue Kopie importieren. Ausführung erst nach Auswahl von Ausführen.
JSON file|JSON 文件|Ficheiro JSON|Archivo JSON|JSON-Datei
Test JSON|测试 JSON|JSON do teste|JSON de la prueba|Test-JSON
Only test definitions are shared. Keep credentials out of names and expected values.|仅共享测试定义，请勿在名称和预期值中填写凭证。|Só as definições são partilhadas. Não inclua credenciais em nomes ou valores esperados.|Solo se comparten definiciones. No incluyas credenciales en nombres o valores esperados.|Nur Testdefinitionen werden geteilt. Keine Zugangsdaten in Namen oder Sollwerten verwenden.
Local writes|本地写入步骤|Escritas locais|Escrituras locales|Lokale Schreibschritte
A new copy will be added. Existing tests will not be replaced.|将添加新副本，不会覆盖现有测试。|Será adicionada uma nova cópia sem substituir testes existentes.|Se añadirá una copia nueva sin sustituir pruebas existentes.|Neue Kopie wird hinzugefügt. Vorhandene Tests werden nicht ersetzt.
Import as new test|导入为新测试|Importar como novo teste|Importar como prueba nueva|Als neuen Test importieren
Validate file|校验文件|Validar ficheiro|Validar archivo|Datei prüfen
Importing…|正在导入…|A importar…|Importando…|Importieren…
Validating…|正在校验…|A validar…|Validando…|Prüfen…
Test files must be 64 KB or smaller.|测试文件不得超过 64 KB。|Os ficheiros devem ter no máximo 64 KB.|Los archivos no pueden superar los 64 KB.|Testdateien dürfen höchstens 64 KB groß sein.
Invalid JSON test file.|测试文件的 JSON 格式无效。|JSON do teste inválido.|JSON de prueba no válido.|Ungültiges JSON in der Testdatei.
Unsupported test file format or version.|不支持的测试文件格式或版本。|Formato ou versão não suportado.|Formato o versión no compatible.|Nicht unterstütztes Testdateiformat oder Version.
Invalid test file structure.|测试文件结构无效。|Estrutura do ficheiro inválida.|Estructura del archivo no válida.|Ungültige Struktur der Testdatei.
A single-operation test must contain exactly one step.|单操作测试必须只有一个步骤。|Um teste simples deve conter um único passo.|Una prueba simple debe contener un solo paso.|Einzeloperationstest muss genau einen Schritt enthalten.
Test file network does not match its operations.|测试文件的网络与操作不匹配。|A rede não corresponde às operações.|La red no coincide con las operaciones.|Netzwerk der Testdatei passt nicht zu den Operationen.
Invalid parameters in test file.|测试文件中包含无效参数。|Parâmetros inválidos no ficheiro.|Parámetros no válidos en el archivo.|Ungültige Parameter in der Testdatei.
Credential fields and unsafe keys are not allowed.|不允许包含凭证字段或不安全的键名。|Campos de credenciais e chaves inseguras não são permitidos.|No se permiten campos de credenciales ni claves inseguras.|Zugangsdatenfelder und unsichere Schlüssel sind nicht erlaubt.
Encode large integers as strings.|大整数必须使用字符串表示。|Represente inteiros grandes como texto.|Representa los enteros grandes como cadenas.|Große Ganzzahlen als Zeichenfolgen angeben.
Invalid response path.|响应路径无效。|Caminho de resposta inválido.|Ruta de respuesta no válida.|Ungültiger Antwortpfad.
Saved definition exported. Unsaved edits are not included.|已导出保存的定义，不包含未保存的编辑。|Definição guardada exportada. Alterações não guardadas não incluídas.|Definición guardada exportada. No incluye cambios sin guardar.|Gespeicherte Definition exportiert. Ungespeicherte Änderungen sind nicht enthalten.
Test imported. Review it before running.|测试已导入，请检查后再运行。|Teste importado. Reveja antes de executar.|Prueba importada. Revísala antes de ejecutar.|Test importiert. Vor Ausführung prüfen.
Scenario name|场景名称|Nome do cenário|Nombre del escenario|Szenarioname
Steps run in order. A failure skips every remaining step. No rollback is performed.|步骤按顺序运行，失败后跳过剩余步骤，不自动回滚。|Os passos seguem a ordem. Uma falha ignora os restantes. Sem reversão.|Los pasos siguen el orden. Un fallo omite los restantes. Sin reversión.|Schritte laufen der Reihe nach. Bei Fehler werden übrige übersprungen. Kein Zurücksetzen.
Step|步骤|Passo|Paso|Schritt
Steps|步骤数|Passos|Pasos|Schritte
Move up|上移|Subir|Subir|Nach oben
Move down|下移|Descer|Bajar|Nach unten
Remove step|删除步骤|Remover passo|Eliminar paso|Schritt entfernen
Reference an earlier response with|引用前面响应的格式：|Referencie uma resposta anterior com|Referencia una respuesta anterior con|Frühere Antwort referenzieren mit
Add step|添加步骤|Adicionar passo|Añadir paso|Schritt hinzufügen
Add contract step|添加合约步骤|Adicionar passo de contrato|Añadir paso de contrato|Vertragsschritt hinzufügen
Choose a contract and method.|选择合约和方法。|Escolha um contrato e um método.|Elige un contrato y un método.|Vertrag und Methode auswählen.
Method|方法|Método|Método|Methode
Select method|选择方法|Selecionar método|Seleccionar método|Methode auswählen
Value|值|Valor|Valor|Wert
Literal|字面值|Literal|Literal|Literal
Write|写入|Escrever|Escribir|Schreiben
Run scenario|运行场景|Executar cenário|Ejecutar escenario|Szenario ausführen
Step report|步骤报告|Relatório de passos|Informe de pasos|Schrittbericht
Report uses the saved snapshot from this run. Unsaved edits are not shown.|报告使用本次运行的保存快照，不反映未保存的编辑。|O relatório usa o registo desta execução, sem alterações não guardadas.|El informe usa la copia de esta ejecución, sin cambios no guardados.|Bericht nutzt den Schnappschuss dieser Ausführung, ohne ungespeicherte Änderungen.
All steps run again. Local writes change the demo counter and cannot be rolled back automatically. ME steps are read-only.|所有步骤会重新执行；本地写入会修改演示计数器，不自动回滚。ME 步骤仅查询。|Todos os passos serão repetidos. Escritas locais alteram o contador sem reversão automática. Passos ME são só de leitura.|Se repetirán todos los pasos. Las escrituras locales cambian el contador sin reversión automática. Los pasos ME son de solo lectura.|Alle Schritte werden erneut ausgeführt. Lokales Schreiben ändert den Zähler ohne automatisches Zurücksetzen. ME-Schritte lesen nur.
Confirm and run|确认并运行|Confirmar e executar|Confirmar y ejecutar|Bestätigen und ausführen
New scenario|新场景|Novo cenário|Nuevo escenario|Neues Szenario
New EVM scenario|新建 EVM 场景|Novo cenário EVM|Nuevo escenario EVM|Neues EVM-Szenario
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
Pending transaction|待确认交易|Transação pendente|Transacción pendiente|Ausstehende Transaktion
Transaction submitted|交易已提交|Transação enviada|Transacción enviada|Transaktion gesendet
It is broadcast but not confirmed yet. Checking the hash does not resend it.|交易已广播但尚未确认。查询哈希不会重新发送交易。|Foi transmitida mas ainda não confirmada. Consultar o hash não a reenvia.|Se difundió pero aún no está confirmada. Consultar el hash no la reenvía.|Sie wurde gesendet, ist aber noch nicht bestätigt. Die Hash-Prüfung sendet sie nicht erneut.
Check confirmation|查询确认状态|Verificar confirmação|Comprobar confirmación|Bestätigung prüfen
Checking…|查询中…|A verificar…|Comprobando…|Wird geprüft…
Confirmed in block|已在区块确认|Confirmada no bloco|Confirmada en el bloque|Bestätigt in Block
Still pending.|仍在等待确认。|Ainda pendente.|Aún pendiente.|Noch ausstehend.
The transaction reverted.|交易已回滚。|A transação foi revertida.|La transacción se revirtió.|Die Transaktion wurde zurückgesetzt.
Transaction is pending confirmation.|交易已广播，等待确认。|A transação aguarda confirmação.|La transacción está pendiente de confirmación.|Die Transaktion wartet auf Bestätigung.
Waiting for confirmation…|等待确认…|A aguardar confirmação…|Esperando confirmación…|Warten auf Bestätigung…
Auto-checking every 4 seconds.|每 4 秒自动查询一次。|Verificação automática a cada 4 segundos.|Comprobación automática cada 4 segundos.|Automatische Prüfung alle 4 Sekunden.
The write is confirmed. Rerun the scenario to complete the steps that were skipped.|写入已确认。请重新运行场景以完成此前被跳过的步骤。|A escrita foi confirmada. Execute o cenário novamente para concluir os passos ignorados.|La escritura está confirmada. Vuelve a ejecutar el escenario para completar los pasos omitidos.|Das Schreiben ist bestätigt. Szenario erneut ausführen, um die übersprungenen Schritte abzuschließen.
The transaction was mined but reverted.|交易已上链但执行回滚。|A transação foi incluída mas revertida.|La transacción se incluyó pero se revirtió.|Die Transaktion wurde aufgenommen, aber zurückgesetzt.
Switch to Read methods and query the contract after confirmation to verify the stored value.|确认后切换到查询方法读取合约，验证存储值。|Após a confirmação, mude para Métodos de leitura para verificar o valor.|Tras la confirmación, cambia a Métodos de lectura para comprobar el valor.|Nach der Bestätigung zu Lesemethoden wechseln und den Wert prüfen.
Skipped|已跳过|Ignorado|Omitido|Übersprungen
Not run|未运行|Não executado|Sin ejecutar|Nicht ausgeführt
ME testnet|ME 测试网|Rede de testes ME|Red de pruebas ME|ME-Testnetz
ME network|ME 网络|Rede ME|Red ME|ME-Netzwerk
Local simulator|本地模拟器|Simulador local|Simulador local|Lokaler Simulator
Runs only in this workspace; never sends an ME transaction.|仅在本工作区运行，不会发送 ME 交易。|Corre apenas neste espaço de trabalho; nunca envia uma transação ME.|Se ejecuta solo en este espacio; nunca envía una transacción ME.|Läuft nur in diesem Arbeitsbereich; sendet nie eine ME-Transaktion.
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
Greater than or equal|大于等于|Maior ou igual a|Mayor o igual que|Größer oder gleich
Expected reference|预期引用|Referência esperada|Referencia esperada|Erwartete Referenz
Expected value|预期值|Valor esperado|Valor esperado|Sollwert
Valid JSON, e.g. 7 or "me-demo"|有效 JSON，例如 7 或 "me-demo"|JSON válido, por exemplo 7 ou "me-demo"|JSON válido, por ejemplo 7 o "me-demo"|Gültiges JSON, z. B. 7 oder "me-demo"
Skip to workspace|跳到工作区|Ir para o espaço de trabalho|Ir al espacio de trabajo|Zum Arbeitsbereich springen
Developer workspace|开发者工作台|Espaço de desenvolvimento|Espacio de desarrollo|Entwicklungsumgebung
Local workspace|本地工作区|Espaço de trabalho local|Espacio de trabajo local|Lokaler Arbeitsbereich
Personal project|个人项目|Projeto pessoal|Proyecto personal|Persönliches Projekt
LOCAL|本地|LOCAL|LOCAL|LOKAL
Workspace|工作区|Espaço de trabalho|Espacio de trabajo|Arbeitsbereich
Contract testing|合约测试|Testes de contrato|Pruebas de contrato|Vertragstests
Console|控制台|Consola|Consola|Konsole
Advanced|高级|Avançado|Avanzado|Erweitert
No contracts|还没有合约|Ainda não há contratos|Aún no hay contratos|Noch keine Verträge
Guided check|引导检查|Verificação guiada|Comprobación guiada|Geführte Prüfung
Run again|再运行一次|Executar novamente|Ejecutar de nuevo|Erneut ausführen
JSON console|JSON 控制台|Consola JSON|Consola JSON|JSON-Konsole
Guided|引导|Guiado|Guiado|Geführt
Check network|检查网络|Verificar rede|Comprobar red|Netzwerk prüfen
Verified|已验证|Verificado|Verificado|Bestätigt
Step failed|步骤失败|Passo falhou|Paso fallido|Schritt fehlgeschlagen
Run check|运行检查|Executar verificação|Ejecutar comprobación|Prüfung ausführen
Save check|保存检查|Guardar verificação|Guardar comprobación|Prüfung speichern
Open in Tests|在测试中打开|Abrir em Testes|Abrir en Pruebas|In Tests öffnen
Check first.|请先检查。|Verifique primeiro.|Comprueba primero.|Zuerst prüfen.
Save|保存|Guardar|Guardar|Speichern
Run|运行|Executar|Ejecutar|Ausführen
Local|本地|Local|Local|Lokal
Details|详情|Detalhes|Detalles|Details
Workspace navigation|工作区导航|Navegação do espaço de trabalho|Navegación del espacio de trabajo|Arbeitsbereichsnavigation
Workbench|工作台|Bancada|Banco de trabajo|Werkbank
Tests|测试|Testes|Pruebas|Tests
Operations|操作|Operações|Operaciones|Operationen
ME queries & local simulator|ME 查询与本地模拟器|Consultas ME e simulador local|Consultas ME y simulador local|ME-Abfragen und lokaler Simulator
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
Writes local simulator state only.|仅修改本地模拟器状态。|Altera apenas o estado do simulador local.|Solo modifica el estado del simulador local.|Ändert nur den Zustand des lokalen Simulators.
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
Test saved.|测试已保存。|Teste guardado.|Prueba guardada.|Test gespeichert.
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
Your first test starts in Console|在控制台创建第一个测试|Crie o primeiro teste na Consola|Crea tu primera prueba en la consola|Ersten Test in der Konsole erstellen
Open console|打开控制台|Abrir consola|Abrir consola|Konsole öffnen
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
ME queries verify the official testnet chain ID. Local simulator operations remain simulated.|ME 查询验证官方测试网链标识，本地模拟器操作仍为模拟。|As consultas ME verificam o ID da rede oficial. As operações do simulador local continuam simuladas.|Las consultas ME verifican el ID de la red oficial. Las operaciones del simulador local siguen simuladas.|ME-Abfragen prüfen die offizielle Testnetz-Chain-ID. Operationen des lokalen Simulators bleiben simuliert.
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
Both the actual and expected values must be integers.|实际值和预期值都必须是整数。|Os valores real e esperado devem ser inteiros.|El valor real y el esperado deben ser enteros.|Istwert und Sollwert müssen ganze Zahlen sein.
The actual value is less than the expected value.|实际值小于预期值。|O valor real é menor que o esperado.|El valor real es menor que el esperado.|Der Istwert ist kleiner als der Sollwert.
Activity|活动|Atividade|Actividad|Aktivität
Run history|运行历史|Histórico de execuções|Historial de ejecuciones|Ausführungsverlauf
Review saved runs and their step results.|查看已保存的运行记录与步骤结果。|Reveja execuções guardadas e os respetivos passos.|Revisa las ejecuciones guardadas y sus pasos.|Gespeicherte Läufe und ihre Schritte prüfen.
No saved runs yet.|还没有运行记录。|Ainda não há execuções.|Aún no hay ejecuciones.|Noch keine Läufe.
Run a test or scenario to see it here.|运行一个测试或场景后会显示在这里。|Execute um teste ou cenário para aparecer aqui.|Ejecuta una prueba o escenario para verlo aquí.|Test oder Szenario ausführen, um es hier zu sehen.
Back to history|返回历史|Voltar ao histórico|Volver al historial|Zurück zum Verlauf
Duration|耗时|Duração|Duración|Dauer
Refresh|刷新|Atualizar|Actualizar|Aktualisieren
Loading…|加载中…|A carregar…|Cargando…|Wird geladen…
Run report|运行报告|Relatório da execução|Informe de ejecución|Ausführungsbericht
Review the steps, assertions and transactions from this run.|查看本次运行的步骤、断言和交易。|Reveja os passos, asserções e transações desta execução.|Revisa los pasos, aserciones y transacciones de esta ejecución.|Schritte, Prüfungen und Transaktionen dieses Laufs prüfen.
Filter by test|按测试筛选|Filtrar por teste|Filtrar por prueba|Nach Test filtern
All runs|全部运行|Todas as execuções|Todas las ejecuciones|Alle Läufe
Load more|加载更多|Carregar mais|Cargar más|Mehr laden
Compare with|对比基线|Comparar com|Comparar con|Vergleichen mit
Baseline|基线|Base|Base|Basis
Current|当前|Atual|Actual|Aktuell
Difference|差异|Diferença|Diferencia|Unterschied
Changed|有变化|Alterado|Cambiado|Geändert
Same|相同|Igual|Igual|Gleich
Missing|缺失|Ausente|Falta|Fehlt
No earlier run to compare with yet.|还没有可对比的上一轮运行。|Ainda não há execução anterior para comparar.|Aún no hay ejecución anterior para comparar.|Noch kein früherer Lauf zum Vergleichen.
No differences after ignoring volatile fields.|忽略波动字段后没有差异。|Sem diferenças após ignorar campos voláteis.|Sin diferencias tras ignorar campos volátiles.|Keine Unterschiede nach Ausblenden flüchtiger Felder.
Volatile fields ignored: timestamps, durations, block height, block hash, transaction hash, nonce and gas used.|已忽略波动字段：时间戳、耗时、区块高度、区块哈希、交易哈希、nonce 和 Gas。|Campos voláteis ignorados: datas, durações, altura/hash do bloco, hash da transação, nonce e gas.|Campos volátiles ignorados: fechas, duraciones, altura/hash de bloque, hash de transacción, nonce y gas.|Flüchtige Felder ignoriert: Zeitstempel, Dauer, Blockhöhe/-hash, Transaktionshash, Nonce und Gas.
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
Read the current value from the local simulator counter.|读取本地模拟器计数器的当前值。|Leia o valor atual do contador do simulador local.|Lee el valor actual del contador del simulador local.|Aktuellen Wert des lokalen Simulator-Zählers lesen.
Set a value in the local simulator. This does not send a blockchain transaction.|修改本地模拟器值，不发送链上交易。|Defina um valor no simulador local. Não envia transações.|Establece un valor en el simulador local. No envía transacciones.|Wert im lokalen Simulator setzen. Sendet keine Blockchain-Transaktion.
Inspect the local simulator metadata. No ME node is connected.|查看本地模拟器信息，此操作不连接 ME 节点。|Inspecione os metadados locais. Não liga a um nó ME.|Inspecciona los metadatos locales. No conecta a un nodo ME.|Lokale Simulator-Metadaten prüfen. Verbindet sich nicht mit einem ME-Knoten.
Query the official ME testnet node. result.value is the verified chain ID; height changes as blocks are produced.|查询官方 ME 测试网节点。result.value 为已验证链标识；height 随出块变化。|Consulte o nó oficial ME. result.value é o ID verificado; height muda com os blocos.|Consulta el nodo oficial ME. result.value es el ID verificado; height cambia con los bloques.|Offiziellen ME-Testnetzknoten abfragen. result.value ist die geprüfte Chain-ID; height ändert sich mit neuen Blöcken.
Read a block from the official ME testnet. Pin height for a repeatable hash assertion.|读取官方 ME 测试网区块，固定 height 可重复检查哈希。|Leia um bloco da rede ME. Fixe height para verificar o hash repetidamente.|Lee un bloque de la red ME. Fija height para verificar su hash repetidamente.|Block aus dem ME-Testnetz lesen. height für wiederholbare Hash-Prüfungen festlegen.
Write to a deployed contract|写入已部署合约|Escrever num contrato implantado|Escribir en un contrato desplegado|In bereitgestellten Vertrag schreiben
Write to contract|写入合约|Escrever no contrato|Escribir en el contrato|In Vertrag schreiben
Write to a contract|写入合约|Escrever num contrato|Escribir en un contrato|In Vertrag schreiben
Save as write + read scenario|保存为写入+读取场景|Guardar como cenário de escrita + leitura|Guardar como escenario de escritura + lectura|Als Schreib-/Lese-Szenario speichern
Create write + read scenario|创建写入+读取场景|Criar cenário de escrita + leitura|Crear escenario de escritura + lectura|Schreib-/Lese-Szenario erstellen
The scenario writes first, then reads the contract back and asserts the stored value.|场景先写入，再读取合约并断言存储值。|O cenário escreve primeiro e depois lê o contrato para validar o valor.|El escenario escribe primero y luego lee el contrato para comprobar el valor.|Das Szenario schreibt zuerst und liest den Vertrag danach zur Prüfung des Werts.
Creating the scenario does not send a transaction. Running it will.|创建场景不会发送交易，运行场景时才会。|Criar o cenário não envia uma transação; executá-lo envia.|Crear el escenario no envía una transacción; ejecutarlo sí.|Das Erstellen sendet keine Transaktion; die Ausführung schon.
Scenario created. Run it to verify the write and read-back.|场景已创建。运行它以验证写入和读取结果。|Cenário criado. Execute-o para validar a escrita e a leitura.|Escenario creado. Ejecútalo para verificar la escritura y la lectura.|Szenario erstellt. Ausführen, um Schreiben und Zurücklesen zu prüfen.
This step signs and broadcasts a real ME EVM transaction.|此步骤会签名并广播真实的 ME EVM 交易。|Este passo assina e transmite uma transação ME EVM real.|Este paso firma y difunde una transacción ME EVM real.|Dieser Schritt signiert und überträgt eine echte ME-EVM-Transaktion.
Read methods|查询方法|Métodos de leitura|Métodos de lectura|Lesemethoden
Write methods|写入方法|Métodos de escrita|Métodos de escritura|Schreibmethoden
Contract mode|合约模式|Modo do contrato|Modo de contrato|Vertragsmodus
Signing account|签名账户|Conta de assinatura|Cuenta de firma|Signierkonto
Transaction hash|交易哈希|Hash da transação|Hash de transacción|Transaktionshash
Gas used|已用 Gas|Gas utilizado|Gas usado|Verbrauchtes Gas
Arguments|参数|Argumentos|Argumentos|Argumente
Block|区块|Bloco|Bloque|Block
Not configured|未配置|Não configurado|No configurado|Nicht konfiguriert
Write method|写入方法|Método de escrita|Método de escritura|Schreibmethode
Write result|写入结果|Resultado da escrita|Resultado de escritura|Schreibergebnis
Confirm contract write|确认合约写入|Confirmar escrita no contrato|Confirmar escritura en contrato|Vertragsschreiben bestätigen
Confirm and write|确认并写入|Confirmar e escrever|Confirmar y escribir|Bestätigen und schreiben
ME EVM testnet · chain ID 400. A write is a real transaction signed by the server test account. It cannot be undone.|ME EVM 测试网 · 链 ID 400。写入是由服务端测试账户签名的真实交易，且无法撤销。|ME EVM · Rede 400. A escrita é uma transação real assinada pela conta de teste do servidor e não pode ser anulada.|ME EVM · Red 400. La escritura es una transacción real firmada por la cuenta de prueba del servidor y no se puede deshacer.|ME EVM · Netzwerk 400. Ein Schreiben ist eine echte, vom Testkonto des Servers signierte Transaktion und kann nicht rückgängig gemacht werden.
Only state-changing methods are listed. The server signs with the test account shown below.|仅列出状态变更方法，服务端使用下方测试账户签名。|Apenas métodos que alteram estado. O servidor assina com a conta de teste abaixo.|Solo métodos que cambian estado. El servidor firma con la cuenta de prueba indicada.|Nur zustandsändernde Methoden. Der Server signiert mit dem unten genannten Testkonto.
No signing account is configured on the server.|服务端未配置签名账户。|Nenhuma conta de assinatura está configurada no servidor.|No hay una cuenta de firma configurada en el servidor.|Auf dem Server ist kein Signierkonto konfiguriert.
This sends a real transaction on the ME EVM testnet and cannot be undone.|这会在 ME EVM 测试网发送真实交易，且无法撤销。|Isto envia uma transação real na rede ME EVM e não pode ser anulada.|Esto envía una transacción real en la red ME EVM y no se puede deshacer.|Dies sendet eine echte Transaktion im ME-EVM-Testnetz und kann nicht rückgängig gemacht werden.
The write succeeded only if the status above is success. Read the contract again to check the stored value.|仅当上方状态为 success 时写入成功；请再次读取合约确认存储值。|A escrita só teve êxito se o estado acima for success. Leia o contrato novamente para verificar o valor.|La escritura solo tuvo éxito si el estado superior es success. Vuelve a leer el contrato para comprobar el valor.|Das Schreiben war nur erfolgreich, wenn der Status oben success ist. Vertrag erneut lesen, um den Wert zu prüfen.
ABI must contain a callable function.|ABI 必须包含可调用方法。|A ABI deve conter uma função invocável.|La ABI debe contener una función invocable.|Die ABI muss eine aufrufbare Funktion enthalten.
Only view and pure methods are listed.|仅列出 view 和 pure 方法。|Apenas métodos view e pure.|Solo métodos view y pure.|Nur view- und pure-Methoden.
ME EVM testnet · chain ID 400.|ME EVM 测试网 · 链 ID 400。|ME EVM · Rede 400.|ME EVM · Red 400.|ME EVM · Netzwerk 400.
Queries and confirmed writes use ME EVM chain ID 400. The server signs with its test account.|查询和已确认的写入使用 ME EVM 链 ID 400，由服务端测试账户签名。|Consultas e escritas confirmadas usam a rede ME EVM 400. O servidor assina com a conta de teste.|Las consultas y escrituras confirmadas usan la red ME EVM 400. El servidor firma con su cuenta de prueba.|Abfragen und bestätigte Schreibvorgänge nutzen ME EVM 400. Der Server signiert mit seinem Testkonto.
Official ME EVM testnet|官方 ME EVM 测试网|Rede ME EVM oficial|Red ME EVM oficial|Offizielles ME-EVM-Testnetz
ME EVM adapter|ME EVM 适配器|Adaptador ME EVM|Adaptador ME EVM|ME-EVM-Adapter
Testnet only|仅测试网|Apenas rede de testes|Solo red de pruebas|Nur Testnetz
Queries and confirmed writes verify EVM chain ID 400. The signing key stays on the server.|查询和已确认的写入都会校验 EVM 链 ID 400，私钥仅保存在服务端。|Consultas e escritas confirmadas verificam a rede EVM 400. A chave de assinatura fica no servidor.|Las consultas y escrituras confirmadas verifican la red EVM 400. La clave de firma permanece en el servidor.|Abfragen und bestätigte Schreibvorgänge prüfen EVM 400. Der Signierschlüssel bleibt auf dem Server.
EVM 400 · testnet|EVM 400 · 测试网|EVM 400 · rede de testes|EVM 400 · red de pruebas|EVM 400 · Testnetz
Running this test signs and broadcasts a new ME EVM transaction each time.|每次运行此测试都会签名并广播一笔新的 ME EVM 交易。|Cada execução assina e transmite uma nova transação ME EVM.|Cada ejecución firma y difunde una nueva transacción ME EVM.|Jede Ausführung signiert und überträgt eine neue ME-EVM-Transaktion.
This run signs and broadcasts ME EVM transactions. They are sent immediately and cannot be undone.|本次运行会签名并广播 ME EVM 交易，立即发送且无法撤销。|Esta execução assina e transmite transações ME EVM. São enviadas imediatamente e não podem ser anuladas.|Esta ejecución firma y difunde transacciones ME EVM. Se envían de inmediato y no se pueden deshacer.|Dieser Lauf signiert und überträgt ME-EVM-Transaktionen. Sie werden sofort gesendet und können nicht rückgängig gemacht werden.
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
