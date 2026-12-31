# Copyright (C) 2021 Romain Bazile
#
# This file is part of the PlanktoScope software.
#
# PlanktoScope is free software: you can redistribute it and/or modify
# it under the terms of the GNU General Public License as published by
# the Free Software Foundation, either version 3 of the License, or
# (at your option) any later version.
#
# PlanktoScope is distributed in the hope that it will be useful,
# but WITHOUT ANY WARRANTY; without even the implied warranty of
# MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
# GNU General Public License for more details.
#
# You should have received a copy of the GNU General Public License
# along with PlanktoScope.  If not, see <http://www.gnu.org/licenses/>.

"""The link of the segmenter to the message bus."""

import json
from os import getenv

import paho.mqtt.client as mqtt
from loguru import logger

from planktoscope.bus_login import KEEPALIVE, read_bus_login

logger.info("planktoscope.mqtt is loaded")


class MQTT_Client:
    """What comes on `topic`, wildcards included. Only the last message is kept."""

    def __init__(
        self, topic, hostname=getenv("MQTT_HOSTNAME", "localhost"), port=1883, name="client"
    ):
        self.__new_message = False
        self.msg = None

        self.client = mqtt.Client()
        self.topic = topic
        self.hostname = hostname
        self.port = port
        self.name = name
        username, password = read_bus_login("segmenter")
        if username:
            self.client.username_pw_set(username, password)
        else:
            logger.error("no message bus login found: the broker will refuse this client")
        self.connect()

    @logger.catch
    def connect(self):
        logger.info(f"trying to connect to {self.hostname}:{self.port}")
        # The broker may start after this program, or stop and come back: loop_start() connects, and
        # connects again after every cut. on_connect() subscribes each time.
        self.client.on_connect = self.on_connect
        self.client.on_subscribe = self.on_subscribe
        self.client.on_message = self.on_message
        self.client.on_disconnect = self.on_disconnect
        self.client.reconnect_delay_set(min_delay=1, max_delay=5)
        self.client.connect_async(self.hostname, self.port, KEEPALIVE)
        self.client.loop_start()

    @logger.catch
    def on_connect(self, client, userdata, flags, rc):
        reason = [
            "0: Connection successful",
            "1: Connection refused - incorrect protocol version",
            "2: Connection refused - invalid client identifier",
            "3: Connection refused - server unavailable",
            "4: Connection refused - bad username or password",
            "5: Connection refused - not authorised",
        ]
        logger.success(f"{self.name} connected to {self.hostname}:{self.port}! - {reason[rc]}")
        self.client.subscribe(self.topic)

    @logger.catch
    def on_subscribe(self, client, obj, mid, granted_qos):
        logger.success(f"{self.name} subscribed to {self.topic}! - mid:{mid} qos:{granted_qos}")

    @logger.catch
    def on_message(self, client, userdata, msg):
        logger.info(f"{self.name}: {msg.topic} {msg.qos} {msg.payload}")
        self.msg = {"topic": msg.topic, "payload": json.loads(msg.payload.decode())}
        self.__new_message = True

    @logger.catch
    def on_disconnect(self, client, userdata, rc):
        if rc != 0:
            logger.error(f"Connection to the MQTT server is unexpectedly lost by {self.name}")
        else:
            logger.warning(f"Connection to the MQTT server is closed by {self.name}")

    def new_message_received(self):
        return self.__new_message

    def read_message(self):
        logger.debug("clearing the __new_message flag")
        self.__new_message = False

    @logger.catch
    def shutdown(self, topic="", message=""):
        logger.info(f"Shutting down mqtt client {self.name}")
        self.client.loop_stop()
        logger.debug(f"Mqtt client {self.name} shut down")
