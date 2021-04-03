import mqtt from "async-mqtt";
import assert = require("assert");

var eventsIntercept = require("events-intercept");
import { InterceptEmitter } from "../common/InterceptEmitter";

var EventEmitter = require("events-intercept").EventEmitter;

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

  constructor(client: mqtt.AsyncMqttClient, topic: string) {
    this.client = client;
    this.topic = topic + "/receiver";

    this.emitter = new EventEmitter();
    var connection = this;
    client.on("message", function (topic, message) {
      connection.emitter.emit("message", topic, message.toString()); // message is Buffer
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
}
