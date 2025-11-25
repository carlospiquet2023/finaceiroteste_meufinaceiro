Empurrar (push) o projeto para um novo repositório remoto

Siga estes passos locais (PowerShell) para enviar todo o projeto para o novo repositório GitHub:

1. Confirme que este diretório é um repositório Git:

```pwsh
git status
```

2. Se quiser manter o `origin` atual e adicionar um novo remote, rode (substitua a URL pelo repo novo):

```pwsh
.\scripts\add-remote-and-push.ps1 -RemoteUrl 'https://github.com/carlospiquet2023/finaceiroteste_meufinaceiro.git' -RemoteName 'new-origin' -Branch 'master'
```

3. Se preferir substituir o `origin` existente (cuidado):

```pwsh
git remote remove origin
git remote add origin 'https://github.com/carlospiquet2023/finaceiroteste_meufinaceiro.git'
git push -u origin master
```

Observações
- O script pedirá credenciais se necessário (token ou usuário/senha dependendo da configuração de Git no seu sistema).
- Se o repositório remoto estiver vazio, o push criará a branch `master` no remoto. Se o repositório remoto tiver um histórico e você quiser forçar um push, faça com cuidado (`--force`) — não recomendado.
