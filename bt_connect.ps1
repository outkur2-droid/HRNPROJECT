param($id)
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Devices.Bluetooth.BluetoothDevice,Windows.Devices.Bluetooth,ContentType=WindowsRuntime]
$null = [Windows.Devices.Enumeration.DeviceInformation,Windows.Devices.Enumeration,ContentType=WindowsRuntime]
$as = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
$getDev = $as.MakeGenericMethod([Windows.Devices.Bluetooth.BluetoothDevice])
$dev = $getDev.Invoke($null, @([Windows.Devices.Bluetooth.BluetoothDevice]::FromIdAsync($id))).GetAwaiter().GetResult()
if ($dev) {
  if (-not $dev.DeviceInformation.Pairing.IsPaired) {
    $pairOp = $as.MakeGenericMethod([Windows.Devices.Enumeration.DevicePairingResult])
    $null = $pairOp.Invoke($null, @($dev.DeviceInformation.Pairing.PairAsync())).GetAwaiter().GetResult()
  }
  $rfOp = $as.MakeGenericMethod([Windows.Devices.Bluetooth.Rfcomm.RfcommDeviceServicesResult])
  try { $null = $rfOp.Invoke($null, @($dev.GetRfcommServicesAsync())).GetAwaiter().GetResult() } catch {}
  Write-Output 'OK'
} else { Write-Output 'ERR' }