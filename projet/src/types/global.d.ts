interface BluetoothDevice {
  gatt?: any;
}

interface BluetoothRemoteGATTServer {
  connect(): Promise<any>;
}

interface BluetoothRemoteGATTService {
  getCharacteristic(uuid: string): Promise<any>;
}

interface BluetoothRemoteGATTCharacteristic {
  writeValue(value: ArrayBuffer): Promise<void>;
  startNotifications(): Promise<void>;
  addEventListener(event: string, handler: any): void;
}

interface Navigator {
  bluetooth: {
    requestDevice(options: any): Promise<BluetoothDevice>;
  };
}
