# 第三次月考改寫：把素材複製到雲端硬碟「改寫工作區」（一次性，2026-12-13）
# 複製：第二次段考轉錄 9 檔（337 題）、HitRate.md、第三次月考已上架題庫（轉成 md，18 份）。
# 題庫從 repo 的 questionbank.json 產生，內容就是線上現行版本。
# 最後自己核對檔案數與題數，印出 PASS 或 FAIL。不覆蓋「定稿」「草稿」裡的任何檔案。
param(
  [string]$Dest = 'H:\我的雲端硬碟\仔功課\第三次月考\改寫工作區'
)
$ErrorActionPreference = 'Stop'
$repo = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$utf8 = New-Object System.Text.UTF8Encoding($false)
$errors = New-Object System.Collections.Generic.List[string]

$materials = 'tm_84','tm_120','tm_134','tm_135','tm_136','tm_137','tm_138','tm_139','tm_140','tm_141','tm_142','tm_143','tm_144','tm_145','tm_146','tm_147','tm_148','tm_149'
$exams = 'Biology','Chemistry','Chinese','Civics','EarthScience','English','History','Math','Physics'
$expectedExamQuestions = 337

function Read-Json($path) { [IO.File]::ReadAllText($path, $utf8) | ConvertFrom-Json }
function Write-Text($path, $text) { [IO.File]::WriteAllText($path, $text, $utf8) }
function Copy-Checked($from, $to) {
  Copy-Item -LiteralPath $from -Destination $to -Force
  if ((Get-FileHash -LiteralPath $from).Hash -ne (Get-FileHash -LiteralPath $to).Hash) { $errors.Add("內容不一致：$to") }
}

try {
  foreach ($d in @('', '段考轉錄', '題庫', '草稿', '定稿')) {
    New-Item -ItemType Directory -Force (Join-Path $Dest $d) | Out-Null
  }

  # 1. 段考轉錄（副檔名加 .txt，雲端連接器才讀得到）
  $examTotal = 0
  foreach ($e in $exams) {
    $from = Join-Path $repo "js\data\ExamArchive${e}M2.js"
    Copy-Checked $from (Join-Path $Dest "段考轉錄\ExamArchive${e}M2.js.txt")
    $examTotal += [regex]::Matches([IO.File]::ReadAllText($from, $utf8), '(?<=^|[{,\s])"?stem"?\s*:', 'Multiline').Count
  }
  if ($examTotal -ne $expectedExamQuestions) { $errors.Add("段考轉錄題數 $examTotal，應為 $expectedExamQuestions") }

  # 2. 命中率彙整
  Copy-Checked (Join-Path $repo 'docs\QA\m2-review\HitRate.md') (Join-Path $Dest 'HitRate.md')

  # 3. 題庫 md
  $bankTotal = 0
  foreach ($id in $materials) {
    $dir = Join-Path $repo "docs\TeachingMaterials\materials\$id"
    $meta = Read-Json (Join-Path $dir 'metadata.json')
    $questions = @((Read-Json (Join-Path $dir 'questionbank.json')).questions | Where-Object { -not $_.variantOf })
    $sb = New-Object System.Text.StringBuilder
    [void]$sb.Append("# $($meta.subject)｜$($meta.chapter)`n`n來源：$id`n題數：$($questions.Count)`n交叉檢查：`n`n## 練習題`n")
    $section = $null; $n = 0
    foreach ($q in $questions) {
      $n++
      $kp = if ($q.knowledgePoint) { $q.knowledgePoint } else { $q.section }
      if ($kp -and $kp -ne $section) { $section = $kp; [void]$sb.Append("`n### $section`n") }
      $stem = ($q.question -replace '\s+', ' ').Trim()
      if ($q.figureSvg) { $stem = "〔原題有附圖〕$stem" }
      [void]$sb.Append("`nQ$n. $stem`n")
      $opts = @($q.options)
      $multi = [string]$q.answer -cmatch '^(\([A-E]\)){2,}$' -and ($opts -cnotcontains $q.answer)
      $answer = ''
      for ($i = 0; $i -lt $opts.Count; $i++) {
        $letter = [string][char](65 + $i)
        $text = [string]$opts[$i]
        if ($text.StartsWith("($letter)")) { $text = $text.Substring(3).Trim() }
        [void]$sb.Append("($letter) $text`n")
        if (-not $multi -and ([string]$opts[$i] -ceq [string]$q.answer -or [string]$q.answer -ceq "($letter)")) { $answer = "($letter)" }
      }
      if ($multi) { $answer = [string]$q.answer }
      if (-not $answer) { $errors.Add("$id Q${n}：找不到答案對應的選項") }
      [void]$sb.Append("答案：$answer`n詳解：$(([string]$q.explanation -replace '\s+', ' ').Trim())`n")
      if ($q.difficulty) { [void]$sb.Append("難度：$($q.difficulty)`n") }
    }
    $out = Join-Path $Dest "題庫\$id.md"
    Write-Text $out $sb.ToString()
    $written = [regex]::Matches([IO.File]::ReadAllText($out, $utf8), '(?m)^Q\d+\. ').Count
    if ($written -ne $questions.Count) { $errors.Add("$id 寫出 $written 題，應為 $($questions.Count)") }
    $bankTotal += $written
  }

  # 4. 檔案數
  foreach ($check in @(@('段考轉錄', '*.txt', $exams.Count), @('題庫', 'tm_*.md', $materials.Count))) {
    $count = @(Get-ChildItem -LiteralPath (Join-Path $Dest $check[0]) -Filter $check[1] -File).Count
    if ($count -ne $check[2]) { $errors.Add("$($check[0]) 有 $count 檔，應為 $($check[2])") }
  }
  if (-not (Test-Path -LiteralPath (Join-Path $Dest 'HitRate.md'))) { $errors.Add('缺 HitRate.md') }
}
catch { $errors.Add($_.Exception.Message) }

if ($errors.Count -eq 0) {
  Write-Host "PASS  段考轉錄 $($exams.Count) 檔（$examTotal 題）、HitRate.md、題庫 $($materials.Count) 檔（$bankTotal 題）→ $Dest"
  exit 0
}
Write-Host 'FAIL'
$errors | ForEach-Object { Write-Host "  - $_" }
exit 1
