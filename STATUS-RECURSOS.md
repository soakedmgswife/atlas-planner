# ATLAS 2.0 — status das sugestões do PWABuilder

| Sugestão | Status nesta versão | Observação |
|---|---|---|
| Ícone PNG 192×192 | Implementado | Manifesto atualizado |
| Ícone PNG 512×512 | Implementado | Manifesto atualizado |
| Screenshots | Incluídos | Prévias visuais de instalação |
| Categories | Implementado | productivity, education, utilities |
| PWA ou app nativo | Declarado | prefer_related_applications=false |
| related_applications / ID nativo | Não aplicável ainda | Não há app nativo publicado nem ID real |
| IARC age rating | Pendente | Não inventar um identificador de classificação |
| display_override | Implementado | standalone com fallback minimal-ui |
| dir | Declarado | Suporte de navegador limitado |
| scope_extensions | Não aplicável | Apenas um domínio em uso |
| shortcuts | Implementado | Início, tarefas, calendário e anotações |
| file_handlers | Preparado | TXT, MD e JSON em navegadores compatíveis |
| launch_handler | Declarado | Suporte limitado por navegador |
| protocol_handlers | Declarado | web+atlas, se o sistema aceitar registro |
| share_target | Implementado para texto/links | GET; sem anexos pelo share target nesta hospedagem estática |
| Widgets | Não aplicável ao PWA Android genérico | Exige recurso nativo/específico do sistema |
| Edge Side Panel | Não aplicável | Recurso desktop Edge |
| Windows control-overlay | Não aplicável | Recurso desktop Windows |
| Tabbed display mode | Não aplicável | Recurso desktop compatível; não necessário no Android |
| Note-taking | Declarado | new_note_url para a área de anotações |
| Periodic background sync | Preparado, condicional | Navegador e permissão precisam suportar |
| Background sync | Pendente | A sincronização real requer backend e fila de operações |
| Push notifications | Parcial | SW recebe push; falta servidor/VAPID para envio remoto |

## Próxima etapa técnica
Criar backend com autenticação e banco de dados para sincronizar os dados do tablet, depois conectar push remoto e sincronização em segundo plano. Sem isso, não existe sincronização de verdade entre sessões/dispositivos, mesmo que o manifesto tenha todos os campos.


## Revisão 2.1 — validações e limites reais

- Capturas do manifesto verificadas com leitura dos arquivos: dimensões e MIME types correspondem aos PNGs reais; caminhos relativos conferidos.
- `display_override` usa o identificador correto `window-controls-overlay` e mantém fallback para `standalone` e `minimal-ui`.
- CSS de Window Controls Overlay incluído para janelas desktop compatíveis. Não altera o modo de exibição Android/tablet.
- `edge_side_panel` incluído com largura preferida de 420 px. É recurso do Microsoft Edge desktop e a documentação da Microsoft informa que está em processo de descontinuação (atualização de julho de 2026); não é recurso do Redmi Pad.
- Background Sync tenta atualizar o cache do shell do aplicativo após conexão instável, quando suportado. **Não sincroniza tarefas/anotações entre dispositivos**: os dados continuam locais até existir backend/API.
- `related_applications` não recebeu ID fictício. É necessário definir/registrar o pacote Android e a listagem da loja, se aplicável.
- `iarc_rating_id` não foi inventado. O identificador é emitido após a classificação oficial IARC no fluxo de publicação.
- `scope_extensions` não foi preenchido com domínios aleatórios. Só deve listar origens adicionais controladas pelo projeto, cada uma com o arquivo de associação `/.well-known/web-app-origin-association`.
- `widgets` do manifesto documentado pela Microsoft refere-se ao Windows 11 Widgets Board e exige templates Adaptive Cards e dados servidos por URL. Isso não cria widgets Android no Redmi Pad 2. Um widget Android real exige implementação nativa Android.
