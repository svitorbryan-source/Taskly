# Mylo Android Agent — arquitetura e limites

## Objetivo

O aplicativo Android é a camada de execução local do Mylo. O Gemini continua interpretando pedidos e planejando ações no backend; o Android executa somente ferramentas permitidas e devolve resultados mínimos ao chat.

## Componentes

1. **UI nativa (Kotlin + Jetpack Compose):** chat, prévia de ações, confirmação, permissões e histórico.
2. **Autenticação:** integrar Supabase Auth com OAuth/PKCE e deep link Android. A sessão deve usar armazenamento seguro do SDK; nunca embutir service-role ou segredo Gemini no APK.
3. **Backend Mylo:** reutilizar a Edge Function `mylo-chat`. O backend propõe ações estruturadas; o cliente valida e executa apenas ações incluídas em uma allowlist.
4. **AndroidAssistantBridge:** adaptadores locais para contatos, discador, WhatsApp e composição de e-mail.
5. **Action approval:** ações externas devem mostrar destino, conteúdo e aplicativo antes de continuar. A confirmação vale para uma ação específica, não como autorização ilimitada.

## Ferramentas nativas preparadas

| Ferramenta | Comportamento | Permissão |
|---|---|---|
| `contacts.search` | Pesquisa contatos locais | `READ_CONTACTS` em tempo de execução |
| `contacts.pick` | Abre seletor nativo de contato | Concessão temporária pelo Android |
| `whatsapp.open_chat` | Abre `wa.me` com texto opcional pré-preenchido | Sem permissão de contatos; não envia automaticamente |
| `phone.open_dialer` | Abre discador com número | Sem `CALL_PHONE`; usuário inicia a ligação |
| `email.compose` | Abre app de e-mail com rascunho | Sem acesso direto à caixa postal |

## Limites intencionais

- Não ler notificações: requer acesso especial concedido manualmente pelo usuário e uma política de retenção clara.
- Não usar Accessibility Service para controlar WhatsApp ou outros apps de forma invisível.
- Não enviar mensagens pessoais automaticamente por meio de interfaces não oficiais.
- O link universal do WhatsApp abre uma conversa e pode preencher o texto; o usuário ainda revisa e envia.
- Não copiar a agenda inteira para Supabase. Consultas de contatos permanecem locais, salvo uma ação explícita e necessária.
- Não registrar conteúdo de mensagens, números completos ou tokens em logs.

## Próximas etapas

1. Implementar Supabase Auth no Android e validar retorno OAuth por deep link.
2. Conectar o chat nativo à Edge Function `mylo-chat`.
3. Definir contrato JSON versionado para ferramentas, por exemplo `contacts.search`, `whatsapp.open_chat`, `phone.open_dialer` e `email.compose`.
4. Adicionar tela de permissões com explicação no momento de uso.
5. Criar prévia/confirmar/cancelar para cada ação externa.
6. Testar em Android físico: permissão negada, app de destino ausente, número inválido, rede indisponível e sessão expirada.
7. Só depois avaliar notificações e outras integrações que exijam acesso especial.

## Build

O workflow `.github/workflows/android.yml` executa `gradle assembleDebug` e publica o artefato `mylo-debug-apk`.
