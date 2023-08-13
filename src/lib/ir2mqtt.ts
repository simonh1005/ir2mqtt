import { PathLike } from "fs";
import { IrEvent, init, IrConnection } from "./ir/ir-controller";
import { MqttConnection, MqttIrMessage, subscribe } from "./mqtt/mqtt";
import { ConnectionStatus, StatusSummary } from "./common/ConnectionStatus";

let mqttConnection: MqttConnection;
let irConnection: IrConnection;
let status: ConnectionStatus = ConnectionStatus.startup;

export async function start(
  brokerUrl: string,
  topic: string,
  irDevice: string,
  lircDevice: string,
  tomlPath: PathLike
) {
  mqttConnection = await subscribe(brokerUrl, topic);

  try {
    irConnection = await init(irDevice, lircDevice, tomlPath);
    status = ConnectionStatus.healthy;

    mqttConnection
      .getEmitter()
      .on("message", function (_topic: string, messageObject: MqttIrMessage) {
        console.log(messageObject);
        irConnection.sendIrCommand(
          messageObject.key,
          messageObject.protocol,
          messageObject.repeats
        );
      });

    irConnection.getEmitter().on("keypress", function (key: IrEvent) {
      mqttConnection.sendMessage(JSON.stringify(key));
    });
  } catch (e) {
    console.error(e);
  }
}

export function getAppStatus(): StatusSummary {
  return {
    irConnectionStatus: irConnection?.getStatus() || ConnectionStatus.error,
    mqttConnectionStatus: mqttConnection?.getStatus() || ConnectionStatus.error,
  };
}
