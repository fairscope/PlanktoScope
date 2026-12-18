# Connect to your PlanktoScope

!!! tip "In short"

    1. Switch the PlanktoScope on and wait two minutes.
    2. Join the Wi-Fi `PlanktoScope {machine-name}` with the password `copepode`.
    3. Open [http://192.168.4.1](http://192.168.4.1) in your web browser.
    
    No 5 GHz Wi-Fi on your device? Use a cable, below.

You use your PlanktoScope from a web browser, on a computer, tablet or phone. This page shows the three ways to reach it, and which address to open for each.

This page describes the 2026 software. On a PlanktoScope that still runs v2025.0.0 or older, the Wi-Fi network is named `pkscope-{machine-name}` and other details differ: see the [documentation of v2025.0.0](https://github.com/fairscope/PlanktoScope/blob/documentation/v2025.0.0/documentation/docs/operation/index.md).

| Way | What you need | Address to open |
| --- | --- | --- |
| [Wi-Fi of the PlanktoScope](#wi-fi-of-the-planktoscope) | A device with 5 GHz Wi-Fi | `http://192.168.4.1` |
| [Cable to a router](#cable-to-a-router) | An Ethernet cable and a router | The address on the screen of the PlanktoScope |
| [Cable to your computer](#cable-to-your-computer) | An Ethernet cable, and a computer that shares its connection | The address on the screen of the PlanktoScope |

In every case, you can also try `http://planktoscope-{machine-name}.local`, where `{machine-name}` is the name of your PlanktoScope (see below). This name works on most computers, but not on every phone or network.

## Find the name and the address of your PlanktoScope

Each PlanktoScope has a _machine name_ made of two words, for example `chain-list`. It comes from the serial number of the Raspberry Pi, so it stays the same as long as the Raspberry Pi is not replaced.

On a PlanktoScope v3.0, the screen shows the machine name at the top, and the address to open at the bottom. While no cable gives the PlanktoScope another address, the screen shows `http://192.168.4.1`.

On a PlanktoScope without a screen, the machine name is in the name of its Wi-Fi network (see below).

!!! tip

    Write the machine name on your PlanktoScope. You will need it if you ever have more than one.

## Wi-Fi of the PlanktoScope

A minute or two after it starts, your PlanktoScope creates its own Wi-Fi network.

1. On your device, open the list of Wi-Fi networks.
2. Choose the network named `PlanktoScope {machine-name}`, for example `PlanktoScope chain-list`.
3. Type the password: `copepode`.
4. In your web browser, open `http://192.168.4.1`.

This Wi-Fi uses the 5 GHz band. It is faster than 2.4 GHz, but its range is shorter: stay in the same room as the PlanktoScope. A device that only has 2.4 GHz Wi-Fi does not see this network: use a cable instead.

When the PlanktoScope is also connected by cable to a network that has internet, the devices on its Wi-Fi reach the internet through it. Otherwise, they keep using their other connections, if any, for the internet.

| Setting of the Wi-Fi | Value |
| --- | --- |
| Name (SSID) | `PlanktoScope {machine-name}` |
| Password | `copepode` |
| Band | 5 GHz |
| Address of the PlanktoScope | `192.168.4.1` |
| Addresses given to your devices | `192.168.4.x` |

## Cable to a router

1. Plug an Ethernet cable between the PlanktoScope and a free port of your router.
2. Wait a few seconds. On a PlanktoScope v3.0, the address at the bottom of the screen changes to the one your router gave.
3. Connect your computer to the same router, by cable or Wi-Fi.
4. In your web browser, open the address shown on the screen.

On a PlanktoScope without a screen, open `http://planktoscope-{machine-name}.local`, or find its address in the list of devices of your router.

## Cable to your computer

Your computer can share its own connection with the PlanktoScope through a cable. The PlanktoScope then gets an address from your computer, and reaches the internet through it.

1. Plug an Ethernet cable between the PlanktoScope and your computer. If your computer has no Ethernet port, use a USB or Thunderbolt Ethernet adapter.
2. Turn on connection sharing on your computer, as described below for [Windows](#windows), [macOS](#macos) or [Linux](#linux).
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

If the screen of the PlanktoScope shows its new address but the browser cannot open it (`ERR_ADDRESS_UNREACHABLE`, or a page that never loads), give your browser the **Local Network** permission. Since macOS Sequoia, an app needs it to reach a device on your network.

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

![Network settings of GNOME, Ethernet adapter options](images/connect/linux-1.png)

![IPv4 tab with "Shared to other computers" selected](images/connect/linux-2.png)

## What is not possible yet

- Connecting the PlanktoScope to an existing Wi-Fi network from the dashboard ([#886](https://github.com/fairscope/PlanktoScope/issues/886)). Use a cable instead.
- Turning off the Wi-Fi of the PlanktoScope ([#701](https://github.com/fairscope/PlanktoScope/issues/701)).

If something does not work, see [Troubleshooting](../troubleshooting/index.md#connection).
