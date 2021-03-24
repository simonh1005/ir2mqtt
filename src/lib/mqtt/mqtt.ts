import mqtt from "async-mqtt";

export async function subscribe(brokerUrl: String, topic: string) {
  const client = mqtt.connect(brokerUrl);

  client.on("connect", async function () {
    
      var granted = await client.subscribe(topic);
      console.log("Subscribed to " + granted[0].topic);

      client.on("message", function (topic, message) {
        // message is Buffer
        try {
          console.log(message.toString());
          client.end();
        } catch (e) {
          console.error("Error while receiving message");
        }
        
      });      
  });
}
