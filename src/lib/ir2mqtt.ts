import { IrEvent, listen } from "./ir/ir-controller";
import { subscribe } from "./mqtt/mqtt";

export async function start(brokerUrl: string, topic: string, irDevice: string, lircDevice: string) {
  const mqttConnection = await subscribe(brokerUrl, topic);
  try{
    const irConnection = listen(irDevice, lircDevice);
    mqttConnection.getEmitter().on("message", function (topic, message) {
      console.log(message);
      irConnection.sendIrCommand(JSON.parse(message).key);
    });
  
    irConnection.getEmitter().on("keypress", function (key: IrEvent) {
      mqttConnection.sendMessage(JSON.stringify(key));
    });
  } catch(e){
    console.error(e);
  }

  
}
