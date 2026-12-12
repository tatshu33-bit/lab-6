# backup.ps1: mongodump with rotation
param(
    [string]$Db = "technomart",
    [string]$BackupRoot = (Join-Path $PSScriptRoot "../backup"),
    [int]$KeepDays = 7
)
New-Item -ItemType Directory -Force -Path $BackupRoot | Out-Null
$target = Join-Path $BackupRoot ("{0}_{1}" -f $Db, (Get-Date -Format "yyyy-MM-dd_HH-mm-ss"))
$log = Join-Path $BackupRoot "backup.log"

function Write-Log($msg) {
    $line = "[{0}] {1}" -f (Get-Date -Format "yyyy-MM-dd HH:mm:ss"), $msg
    Write-Host $line
    Add-Content -Path $log -Value $line
}

Write-Log "Backup started: $Db -> $target"
mongodump --db $Db --out $target --quiet
if ($LASTEXITCODE -ne 0) { Write-Log "ERROR: mongodump exit code $LASTEXITCODE"; exit 1 }

$files = Get-ChildItem -Recurse -File $target
Write-Log ("Done: {0} files, {1:N1} KB" -f $files.Count, (($files | Measure-Object Length -Sum).Sum / 1KB))

# rotation
Get-ChildItem -Directory $BackupRoot |
    Where-Object { $_.Name -like "$($Db)_*" -and $_.LastWriteTime -lt (Get-Date).AddDays(-$KeepDays) } |
    ForEach-Object { Remove-Item -Recurse -Force $_.FullName; Write-Log "Removed old backup: $($_.Name)" }
