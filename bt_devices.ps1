[Console]::OutputEncoding=[Text.Encoding]::UTF8
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Devices.Enumeration.DeviceInformation,Windows.Devices.Enumeration,ContentType=WindowsRuntime]
$null = [Windows.Devices.Bluetooth.BluetoothDevice,Windows.Devices.Bluetooth,ContentType=WindowsRuntime]
$as = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
$findOp = $as.MakeGenericMethod([Windows.Devices.Enumeration.DeviceInformationCollection])
$aqs = [Windows.Devices.Bluetooth.BluetoothDevice]::GetDeviceSelectorFromPairingState($true)
$aqs2 = [Windows.Devices.Bluetooth.BluetoothDevice]::GetDeviceSelectorFromPairingState($false)
$paired = $findOp.Invoke($null, @([Windows.Devices.Enumeration.DeviceInformation]::FindAllAsync($aqs))).GetAwaiter().GetResult()
$unpaired = $findOp.Invoke($null, @([Windows.Devices.Enumeration.DeviceInformation]::FindAllAsync($aqs2))).GetAwaiter().GetResult()
$list = @()
foreach ($dev in $paired) {
  if ($dev.Name) {
    $conn = $false
    try { $conn = [bool]$dev.Properties['System.Devices.Aep.IsConnected'] } catch {}
    $list += [PSCustomObject]@{ id = $dev.Id; name = $dev.Name; connected = $conn; paired = $true; kind = 'Bluetooth (Kayıtlı)' }
  }
}
foreach ($dev in $unpaired) {
  if ($dev.Name -and -not ($list | Where-Object { $_.name -eq $dev.Name })) {
    $list += [PSCustomObject]@{ id = $dev.Id; name = $dev.Name; connected = $false; paired = $false; kind = 'Yakındaki Cihaz' }
  }
}
if ($list.Count -eq 0) { Write-Output '[]' } else { $list | Sort-Object connected -Desc | ConvertTo-Json -Compress }