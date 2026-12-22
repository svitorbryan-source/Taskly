# Mylo — aplicativo Android

Base nativa do Mylo para Android, desenvolvida em Kotlin e Jetpack Compose.

## Estado atual

- Estrutura Android nativa e tela inicial identificadas como Mylo.
- Pipeline GitHub Actions para gerar um APK de depuração.
- Ponte nativa inicial em `AndroidAssistantBridge`:
  - pesquisa de contatos locais após concessão de `READ_CONTACTS`;
  - seletor de contato do Android, sem exigir acesso à agenda inteira;
  - abertura de conversa do WhatsApp com texto pré-preenchido;
  - abertura do discador com número preenchido;
  - composição de e-mail em um aplicativo compatível.
- As ações de WhatsApp, telefone e e-mail entregam o controle ao aplicativo correspondente. Elas não enviam mensagens nem fazem ligações silenciosamente.
- A pesquisa de contatos ocorre no aparelho e não envia a agenda ao backend.

## Ainda em preparação

- Autenticação real do Mylo via Supabase/Google no Android.
- Integração do chat nativo com a Edge Function `mylo-chat`.
- Camada de ferramentas que permita ao Gemini solicitar ações Android com confirmação.
- Interface de permissões e histórico de ações.
- Testes em aparelho físico e política de privacidade final.

O botão de Google na tela inicial permanece desativado até a integração real de autenticação ser concluída. Não inserir chaves privadas, tokens de serviço ou segredos no aplicativo.

## Build

O GitHub Actions executa `gradle assembleDebug` em atualizações do projeto e publica o APK como artefato `mylo-debug-apk`.

## Arquitetura e segurança

Leia [docs/ANDROID_AGENT_ARCHITECTURE.md](docs/ANDROID_AGENT_ARCHITECTURE.md) para os limites de permissões, integrações e próximos passos.
