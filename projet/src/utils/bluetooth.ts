// src/utils/bluetooth.ts
export const SELLER_SERVICE_UUID = "0000abcd-0000-1000-8000-00805f9b34fb";
export const ORDER_CHARACTERISTIC_UUID = "0000dcba-0000-1000-8000-00805f9b34fb";

// --------------------
// Request seller Bluetooth device
// --------------------
export async function receiveOrders(
  device: BluetoothDevice,
  onOrderReceived: (order: any) => void
) {
  try {
    const server = await device.gatt?.connect();
    if (!server) return;

    const service = await server.getPrimaryService(SELLER_SERVICE_UUID);
    const characteristic = await service.getCharacteristic(ORDER_CHARACTERISTIC_UUID);

    await characteristic.startNotifications();

   characteristic.addEventListener(
  "characteristicvaluechanged",
  (event: Event) => {
    // Step 1: convert EventTarget | null to unknown first
    const target = event.target as unknown;

    // Step 2: assert it’s a BluetoothRemoteGATTCharacteristic
    const char = target as BluetoothRemoteGATTCharacteristic;

    // Step 3: use .value (cast to any because TS types don’t include it)
    const value = (char as any).value as DataView;

    if (value) {
      const decoder = new TextDecoder();
      const order = JSON.parse(decoder.decode(value));
      onOrderReceived(order);
    }
  }
);


  } catch (err) {
    console.error("Receive order failed:", err);
  }
}
