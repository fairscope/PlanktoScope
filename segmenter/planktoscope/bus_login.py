"""How a service joins the message bus: with a login, and without a keepalive.

The login is one line, "<name>:<password>", in a file that os/mosquitto/bus-logins.sh writes at
boot. PLANKTOSCOPE_BUS_LOGIN names another file, for the tests and a development machine.
"""

from os import environ

LOGIN_FOLDER = "/home/pi/PlanktoScope/bus"

# In seconds; 0 is none. The broker of Debian 13 (mosquitto 2.0.21) counts it with the time of day:
# when the clock is put forward, it cuts every link that has one, and an acquisition stops.
KEEPALIVE = 0


def read_bus_login(service, path=None):
    """(name, password) from the service's login file, or (None, None) when it is missing."""
    path = path or environ.get("PLANKTOSCOPE_BUS_LOGIN") or f"{LOGIN_FOLDER}/{service}"
    try:
        with open(path, encoding="utf-8") as file:
            line = file.readline().strip()
    except FileNotFoundError:
        return None, None
    name, sep, password = line.partition(":")
    if not sep or not name:
        return None, None
    return name, password
