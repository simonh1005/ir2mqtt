import { listen } from "./ir/ir-controller";
import { subscribe } from "./mqtt/mqtt";

export async function start(brokerUrl: string, topic: string, irDevice: string) {
  const mqttConnection = await subscribe(brokerUrl, topic);
  try{
    const irConnection = listen(irDevice);
    mqttConnection.getEmitter().on("message", function (topic, message) {
      irConnection.sendIrCommand();
    });
  
    irConnection.getEmitter().on("keypress", function (key) {
      mqttConnection.sendMessage(JSON.stringify(key));
    });
  } catch(e){
    console.error(e);
  }

  
}
