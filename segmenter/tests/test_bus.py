"""The link of the segmenter to the message bus."""

from unittest import mock

import planktoscope.mqtt


def test_the_broker_is_not_asked_to_count_its_silence():
    with mock.patch("paho.mqtt.client.Client") as client:
        planktoscope.mqtt.MQTT_Client(topic="segmenter/#")
    client.return_value.connect_async.assert_called_once_with("localhost", 1883, 0)
