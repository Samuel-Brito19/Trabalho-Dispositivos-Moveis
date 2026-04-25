# 🍔 Lanchonete App

Aplicativo Android de controle de vendas e estoque desenvolvido em **React Native** com **Expo**.

## 📱 Funcionalidades

- ✅ **Cadastro de produtos** (nome, preço, estoque, categoria)
- ✅ **Controle de estoque** com alertas de estoque baixo
- ✅ **Registro de vendas** com carrinho multi-produtos
- ✅ **Histórico completo** de vendas
- ✅ **Relatórios gerenciais** (faturamento, produtos mais vendidos, categorias)
- ✅ **Persistência local** com AsyncStorage (funciona offline)

## 🚀 Como rodar o projeto

### Pré-requisitos

- **Node.js** (versão 16 ou superior) — https://nodejs.org
- **npm** (vem com o Node.js)
- **Expo Go** no seu celular Android (baixe na Google Play Store)

### Passo a passo

1. **Extraia os arquivos** do projeto em uma pasta no seu computador

2. **Abra o terminal** dentro da pasta do projeto:
   ```bash
   cd LanchoneteApp
   ```

3. **Instale as dependências**:
   ```bash
   npm install
   ```

4. **Inicie o servidor de desenvolvimento**:
   ```bash
   npx expo start
   ```

5. **Abra o aplicativo no celular**:
   - Abra o app **Expo Go** no seu Android
   - Escaneie o QR code que aparece no terminal
   - O app vai carregar no seu celular automaticamente

### Alternativa: Rodar em um emulador Android

Se tiver o **Android Studio** instalado com um emulador configurado:

```bash
npx expo start --android
```

### Rodar no navegador (para testes rápidos)

```bash
npx expo start --web
```

## 📂 Estrutura do projeto

```
LanchoneteApp/
├── App.js                          # Ponto de entrada + navegação
├── app.json                        # Configurações do Expo
├── package.json                    # Dependências
├── babel.config.js                 # Configuração do Babel
└── src/
    ├── database/
    │   └── database.js             # Persistência (AsyncStorage)
    ├── screens/
    │   ├── HomeScreen.js           # Tela inicial com dashboard
    │   ├── ProductListScreen.js    # Lista de produtos
    │   ├── ProductFormScreen.js    # Cadastro/edição de produtos
    │   ├── SalesScreen.js          # Registro de novas vendas
    │   ├── SalesHistoryScreen.js   # Histórico de vendas
    │   └── ReportsScreen.js        # Relatórios gerenciais
    └── utils/
        └── format.js               # Formatação (moeda, data)
```

## 🎨 Tecnologias utilizadas

- **React Native** 0.73 — Framework multiplataforma
- **Expo** 50 — Plataforma de desenvolvimento
- **React Navigation** — Navegação entre telas
- **AsyncStorage** — Banco de dados local
- **Ionicons** — Biblioteca de ícones

## 💡 Primeira execução

Na primeira vez que abrir o app, ele cria automaticamente **7 produtos de exemplo** para facilitar os testes. Você pode editar, excluir ou adicionar novos produtos normalmente.

## 📝 Autor

Projeto desenvolvido como atividade acadêmica da disciplina de **Programação Para Dispositivos Móveis em Android**.
