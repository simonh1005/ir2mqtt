import mqtt from "async-mqtt";
import assert = require("assert");
import { ConnectionStatus } from "../common/ConnectionStatus";

import { InterceptEmitter } from "../common/InterceptEmitter";

var EventEmitter = require("events-intercept").EventEmitter;

export interface MqttIrMessage {
  key: string;
  protocol?: string;
  repeats?: number;
}

function isMqttIrMessage(message: object): message is MqttIrMessage {
  return "key" in message;
}

export async function subscribe(
  brokerUrl: String,
  topic: string
): Promise<MqttConnection> {
  const client = await mqtt.connectAsync(brokerUrl);

  var granted = await client.subscribe(topic + "/transmitter");

  console.log("Subscribed to " + granted[0].topic);

  return Promise.resolve(new MqttConnection(client, topic));
}

export class MqttConnection {
  client: mqtt.AsyncMqttClient;
  emitter: InterceptEmitter;
  topic: string;
  status: ConnectionStatus;

  constructor(client: mqtt.AsyncMqttClient, topic: string) {
    this.client = client;
    this.topic = topic + "/receiver";
    this.status = ConnectionStatus.healthy; //tbd: Do some actuall error handling and set to different state, when connection drops
    this.emitter = new EventEmitter();
    var connection = this;
    client.on("message", function (topic, message) {
      try {
        const irMessage = JSON.parse(message.toString());
        if (isMqttIrMessage(irMessage)) {
          connection.emitter.emit("message", topic, irMessage); // message is Buffer
        } else {
          console.error(`Ignoring invalid Message: ${message}`);
        }
      } catch (e) {
        console.error(`Could not parse message as JSON. Ignoring: ${message}`);
      }
    });
  }

  async sendMessage(message: string) {
    try {
      assert(
        typeof message === "string",
        "Messages for MQTT-Library must be string-like"
      );
      console.log("Sending message:" + message);
      await this.client.publish(this.topic, message);
    } catch (err) {
      console.error(err);
    }
  }

  getEmitter(): InterceptEmitter {
    return this.emitter;
  }
  getStatus(): ConnectionStatus {
    return this.status;
  }
}
