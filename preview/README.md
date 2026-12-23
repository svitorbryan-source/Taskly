# Mylo — estrutura da prévia

A interface web da Mylo é mantida em módulos para evitar que estilos e controladores voltem a se acumular em `index.html`.

## Estrutura

- `index.html`: estrutura semântica das telas, navegação e formulários.
- `assets/mylo-01-foundation.css`: base visual, intro e autenticação.
- `assets/mylo-02-app-shell.css`: estrutura do aplicativo, navegação e chat.
- `assets/mylo-03-features.css`: componentes e páginas.
- `assets/mylo-04-refinements.css`: ajustes finais e compatibilidade responsiva.
- `assets/mylo-core.js`: inicialização, autenticação, chat e integração principal.
- `assets/mylo-storage.js`: biblioteca local e perfil personalizado.
- `assets/mylo-interface.js`: intro, viewport, ícones de página e microinterações.
- `assets/mylo-chat.js`: controles do chat, menu e composer.
- `assets/mylo-navigation.js`: navegação delegada, preferências e menu Explorar.
- `assets/mylo-audit.js`: exportação, segurança de ações destrutivas e ajustes de interface.
- `tests/validate_structure.py`: validação de estrutura, rotas e recursos locais.

## Ordem de carregamento

A ordem dos quatro arquivos CSS é intencional: há regras de refinamento que sobrescrevem componentes definidos anteriormente. Não reordenar sem uma revisão visual.

Os seis módulos JavaScript também devem permanecer na ordem definida em `index.html`. O módulo principal vem primeiro; os demais controladores dependem da estrutura e dos serviços inicializados por ele. As bibliotecas externas usadas pelo chat e pelo Supabase são carregadas antes dos módulos locais.

## Experiência do produto

- **Conversar** é a entrada principal. Aprendizado, programação, aconselhamento, planejamento e outras competências são tratadas dentro do mesmo chat.
- **Criar** é o ambiente especializado para desenvolver sites, aplicativos e conceitos visuais com a Mylo.
- **Projetos** organiza o planejamento. Nesta versão, a tela informa explicitamente que ainda não existe um repositório persistente de projetos.
- **Explorar** contém a Biblioteca.
- **Personalizar**, **Meu perfil** e **Configurações** ficam na área inferior da navegação.

Intro e autenticação são preservadas. As antigas páginas independentes de Programar e Estudar foram removidas da navegação e do HTML; essas intenções passam pelo chat central.

## Verificações locais

Na raiz do repositório:

```bash
node --check preview/assets/mylo-core.js
node --check preview/assets/mylo-storage.js
node --check preview/assets/mylo-interface.js
node --check preview/assets/mylo-chat.js
node --check preview/assets/mylo-navigation.js
node --check preview/assets/mylo-audit.js
python3 preview/tests/validate_structure.py
```

O workflow `.github/workflows/mylo-quality.yml` executa as verificações estáticas em alterações da prévia.

## Regras de manutenção

1. Não colocar novos blocos `<style>` ou controladores inline em `index.html`.
2. Adicionar estilos ao módulo correspondente, respeitando a ordem de cascata.
3. Adicionar controladores ao módulo responsável pelo domínio e manter a ordem de inicialização.
4. Toda rota declarada em `data-view` ou `data-menu-view` deve ter um painel `data-panel` correspondente.
5. Não marcar uma criação, publicação, exportação ou sincronização como concluída sem confirmação real do serviço responsável.
6. Não remover ou alterar autenticação, histórico, memória ou dados sem revisar as dependências e os fluxos de recuperação.
