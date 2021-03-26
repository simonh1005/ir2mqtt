import mqtt from "async-mqtt";
import assert = require("assert")
import EventEmitter from "node:events";

export async function subscribe(
  brokerUrl: String,
  topic: string
): Promise<MqttConnection> {
  const client = await mqtt.connectAsync(brokerUrl);

  var granted = await client.subscribe(topic + "/transmitter");

  console.log("Subscribed to " + granted[0].topic);

  client.on("message", function (topic, message) {
    // message is Buffer
    try {
      console.log(message.toString());
    } catch (e) {
      console.error("Error while receiving message");
    }
  });

  return Promise.resolve(new MqttConnection(client, topic));
}

export class MqttConnection {
  client: mqtt.AsyncMqttClient;
  topic: string;

  constructor(client: mqtt.AsyncMqttClient, topic: string) {
    this.client = client;
    this.topic = topic + "/receiver";
  }

  async sendMessage(message: string) {
    try{
      assert(typeof message === 'string', "Messages for MQTT-Library must be string-like")
      console.log("Sending message:" + message);      
      await this.client.publish(this.topic, message);
    } catch(err){
      console.error(err);
    }
    
  }

  getEmitter(): EventEmitter{
    return this.client;
  }
}
