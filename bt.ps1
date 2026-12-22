param($st)
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Devices.Radios.Radio,Windows.System.Devices,ContentType=WindowsRuntime]
$asTask = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
$getRadios = $asTask.MakeGenericMethod([System.Collections.Generic.IReadOnlyList[Windows.Devices.Radios.Radio]])
$radios = $getRadios.Invoke($null, @([Windows.Devices.Radios.Radio]::GetRadiosAsync())).GetAwaiter().GetResult()
$bt = $radios | Where-Object { $_.Kind -eq 'Bluetooth' } | Select-Object -First 1
if (-not $bt) { Write-Output 'NoBT'; exit }
if ($st -eq 'Get') { Write-Output $bt.State; exit }
$target = if ($st -eq 'On') { [Windows.Devices.Radios.RadioState]::On } else { [Windows.Devices.Radios.RadioState]::Off }
$setOp = $asTask.MakeGenericMethod([Windows.Devices.Radios.RadioAccessStatus])
$null = $setOp.Invoke($null, @($bt.SetStateAsync($target))).GetAwaiter().GetResult()
Start-Sleep -Milliseconds 300
Write-Output $bt.State