param(
  [Parameter(Mandatory=$true)]
  [string]$RemoteUrl,
  [string]$RemoteName = 'new-origin',
  [string]$Branch = 'master'
)

Write-Host "Verificando repositório local..."
git rev-parse --is-inside-work-tree 2>$null
if ($LASTEXITCODE -ne 0) {
  Write-Error "Este diretório não parece ser um repositório Git. Execute este script a partir da raiz do projeto."; exit 1
}

$existing = git remote get-url $RemoteName 2>$null
if ($LASTEXITCODE -eq 0) {
  Write-Host "Remote '$RemoteName' já existe com URL: $existing" -ForegroundColor Yellow
  $confirm = Read-Host "Deseja sobrescrever este remote? (y/N)"
  if ($confirm -ne 'y') { Write-Host 'Abortando'; exit 0 }
  git remote remove $RemoteName
}

Write-Host "Adicionando remote '$RemoteName' -> $RemoteUrl"
git remote add $RemoteName $RemoteUrl

Write-Host "Enviando branch '$Branch' para remote '$RemoteName' (pode pedir credenciais)..."
git push -u $RemoteName $Branch

if ($LASTEXITCODE -eq 0) { Write-Host "Push concluído com sucesso!" -ForegroundColor Green } else { Write-Error "Push falhou" }
