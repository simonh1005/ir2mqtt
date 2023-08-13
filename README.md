# ir2mqtt

NodeJS server to allow sending and receiving IR commands via MQTT

This application consists of an MQTT-client and a small library that is able to receive and transmit IR-signals using an already configured ir-keymap (reveive) and ir-ctl (send). The application will connect to a given BROKER and will publish to reveived IR-commands on one Topic, while it subscribes to a second Topic waiting for Keys to send out via IR.

## Installation

Install dependencies and compile the application

```bash
npm install //onm productions add the --production flag
npm run compile

npm start-local //runs with default settings from env.defaults. see configuration chapter
```

## Configuration

The application is configured via environement variables. When running with `npm run start-local` the environment will be filled using dotenv-defaults. You can also overwrite them by providing an own `.env` file. Alternatively, you can fill the enviroment with any other way and just run the normal start script.

To see all available env params, see the `.env.defaults` file

## Usage

When the server is startet, you can communicate with it via MQTT
Messages can be sent to `<my-tpoic-path>/transmitter` and should look like this:

```json
{
  "key": "KEY_POWER",
  "protocol": "rc5-variant",
  "repreats": 1
}
```

### Receive IR-Events

Receive IR-events will be published to `<my-tpoic-path>/receiver`. The attributes are taken over from [input-events](https://github.com/risacher/input-event) and extended by an attribut called "key" containing the key-name like known by ir-keymap (for easier usage than the key-code)
An example message looks like this:

```json
{
  "tssec": 1617468812,
  "tsusec": 295485,
  "type": 1,
  "code": 103,
  "value": 1,
  "key": "KEY_UP"
}
```
