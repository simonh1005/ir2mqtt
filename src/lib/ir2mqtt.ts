import { PathLike } from "fs";
import { IrEvent, init } from "./ir/ir-controller";
import { subscribe } from "./mqtt/mqtt";

export async function start(brokerUrl: string, topic: string, irDevice: string, lircDevice: string, tomlPath: PathLike) {
  const mqttConnection = await subscribe(brokerUrl, topic);
  try{
    const irConnection = await init(irDevice, lircDevice, tomlPath);
    mqttConnection.getEmitter().on("message", function (topic, message) {
      console.log(message);
      var messageObject = JSON.parse(message);
      irConnection.sendIrCommand(messageObject.key, messageObject.protocol);
    });
  
    irConnection.getEmitter().on("keypress", function (key: IrEvent) {
      mqttConnection.sendMessage(JSON.stringify(key));
    });
  } catch(e){
    console.error(e);
  }

  
}
