# Connect to your PlanktoScope

The PlanktoScope has a small computer inside, and you talk to it from your own. There is nothing to install: its dashboard is a page that opens in the web browser of a computer, a tablet or a phone.

!!! info "For the PlanktoScope v3.0 (software v2026.0)"

    Another model? Open the software pages of the [v2.6](https://www.fairscope.com/docs/planktoscope-v2-6/software), the [v2.5](https://www.fairscope.com/docs/planktoscope-v2-5/software) or the [v2.1](https://www.fairscope.com/docs/planktoscope-v2-1/software).

!!! tip "In short"

    1. Switch the PlanktoScope on and wait two minutes.
    2. Join the Wi-Fi `PlanktoScope {machine-name}` with the password `copepode`.
    3. Open [http://192.168.4.1](http://192.168.4.1) in your web browser.

## Choose a way

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:16px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![The PlanktoScope and your device, by Wi-Fi](images/connect/way-wifi.webp)
**[Wi-Fi of the PlanktoScope](#wi-fi-of-the-planktoscope)**<br/>The simplest. Your device needs 5 GHz Wi-Fi.
</div>
<div markdown>
![A cable from the PlanktoScope to a router](images/connect/way-router.webp)
**[Cable to a router](#cable-to-a-router)**<br/>Fast copies, and internet for updates.
</div>
<div markdown>
![A cable from the PlanktoScope to your computer](images/connect/way-computer.webp)
**[Cable to your computer](#cable-to-your-computer)**<br/>Without a router. Your computer shares its connection.
</div>
</div>

This page describes the 2026 software. With v2025.0.0 or older, the Wi-Fi network is named `pkscope-{machine-name}` and other details differ: see the [documentation of v2025.0.0](https://github.com/fairscope/PlanktoScope/blob/documentation/v2025.0.0/documentation/docs/operation/index.md).

## Find the name and the address of your PlanktoScope

![The screen of the PlanktoScope v3.0: the machine name at the top, the address to open at the bottom](images/connect/screen.webp){ width="480" }

On a PlanktoScope v3.0, the screen shows both. On a model without a screen, look at the list of Wi-Fi networks: the name of the PlanktoScope is part of the name of its network.

Write the name on your PlanktoScope: you will need it if you ever have more than one.

??? info "More about the name and the address"

    Each PlanktoScope has a _machine name_ made of two words, for example `chain-list`. The two words come from the serial number of the Raspberry Pi, the small computer inside, so the name stays the same until that computer is replaced.

    While no cable gives the PlanktoScope another address, the screen shows `http://192.168.4.1`.

    You can also try `http://planktoscope-{machine-name}.local`. This name works on most computers, but not on every phone or network.

## Wi-Fi of the PlanktoScope

![The list of Wi-Fi networks: PlanktoScope chain-list is selected, the password is copepode](images/connect/wifi-list.webp){ width="480" }

1. On your device, open the list of Wi-Fi networks. The PlanktoScope appears a minute or two after it starts.
2. Choose `PlanktoScope {machine-name}`, for example `PlanktoScope chain-list`.
3. Type the password: `copepode`.
4. In your web browser, open [http://192.168.4.1](http://192.168.4.1).

Stay in the same room. This Wi-Fi uses the 5 GHz band, which is faster than 2.4 GHz but does not reach as far. If your device only has 2.4 GHz Wi-Fi, it does not see this network. Use a cable instead.

??? info "Settings of this Wi-Fi, and internet"

    | Setting | Value |
    | --- | --- |
    | Name (SSID) | `PlanktoScope {machine-name}` |
    | Password | `copepode` |
    | Band | 5 GHz |
    | Address of the PlanktoScope | `192.168.4.1` |
    | Addresses given to your devices | `192.168.4.x` |

    When the PlanktoScope is also connected by cable to a network that has internet, the devices on its Wi-Fi reach the internet through it. Otherwise, they keep using their other connections, if any, for the internet.

## Cable to a router

![An Ethernet cable plugged into the PlanktoScope](images/connect/ethernet.webp){ width="480" }

1. Plug an Ethernet cable between the PlanktoScope and a free port of your router.
2. Wait a few seconds. On a PlanktoScope v3.0, the address at the bottom of the screen changes to the one your router gave.
3. Connect your computer to the same router, by cable or Wi-Fi.
4. In your web browser, open the address shown on the screen.

On a PlanktoScope without a screen, open `http://planktoscope-{machine-name}.local`, or find its address in the list of devices of your router.

## Cable to your computer

With a single cable and no router, your computer can share its own connection. The PlanktoScope then gets an address from your computer, and reaches the internet through it.

1. Plug an Ethernet cable between the PlanktoScope and your computer. If your computer has no Ethernet port, use a USB or Thunderbolt Ethernet adapter.
2. Turn on connection sharing on your computer: [Windows](#windows), [macOS](#macos) or [Linux](#linux).
3. Wait a few seconds. On a PlanktoScope v3.0, the address at the bottom of the screen changes from `http://192.168.4.1` to the one your computer gave.
4. In your web browser, open the address shown on the screen.

### Windows

1. Open **Control Panel**.
2. Go to **Network and Internet > Network and Sharing Center > Change adapter settings**.
3. Right-click the adapter that has internet access, and choose **Properties**.
4. Open the **Sharing** tab.
5. Check **Allow other network users to connect through this computer's Internet connection**.
6. Choose the Ethernet adapter the PlanktoScope is plugged into.
7. Click **OK**.

### macOS

1. Open **System Settings**.
2. Go to **General > Sharing**, and open the details of **Internet Sharing**.
3. Under **Share your connection from**, choose the connection that has internet, for example **Wi-Fi**.
4. Under **To computers using**, check the Ethernet adapter the PlanktoScope is plugged into. If several are listed and you do not know which one it is, check all of them.
5. Turn on **Internet Sharing**, and confirm.
6. Check that **Internet Sharing** is still on: changing the checkboxes can turn it off.

**The browser cannot open the address?** (`ERR_ADDRESS_UNREACHABLE`, or a page that never loads.) The cable is probably not to blame. Since macOS Sequoia, an app needs the **Local Network** permission to reach a device on your network.

1. Open **System Settings > Privacy & Security > Local Network**.
2. Turn on the switch next to your browser, for example **Google Chrome**.
3. Quit the browser completely with **Cmd + Q**, then open it again. Closing the window is not enough.
4. Open the address shown on the screen again.

### Linux

On a GNOME desktop (Ubuntu, Fedora, Debian):

1. Open **Settings > Network**.
2. Open the options of the Ethernet adapter the PlanktoScope is plugged into.
3. In the **IPv4** tab, choose **Shared to other computers**.
4. Click **Apply**.

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:16px;line-height:1.5;margin:0 0 16px" markdown>
<div markdown>
![Network settings of GNOME, Ethernet adapter options](images/connect/linux-1.png)
</div>
<div markdown>
![IPv4 tab with "Shared to other computers" selected](images/connect/linux-2.png)
</div>
</div>

## What is not possible yet

- Connecting the PlanktoScope to an existing Wi-Fi network from the dashboard ([#886](https://github.com/fairscope/PlanktoScope/issues/886)). Use a cable instead.
- Turning off the Wi-Fi of the PlanktoScope ([#701](https://github.com/fairscope/PlanktoScope/issues/701)).

If something does not work, see [Troubleshooting](../troubleshooting/index.md#connection).
