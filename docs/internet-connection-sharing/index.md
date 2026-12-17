# Enabling Internet Connection Sharing (ICS)

This page is now part of the documentation: see [Connect to your PlanktoScope](https://docs.planktoscope.community/operation/connect/#cable-to-your-computer).

## Overview

Internet Connection Sharing (ICS) allows a computer with an active internet connection to share that connection with other devices through another network interface (Ethernet, Wi-Fi, etc.).

## Windows

1. Open **Control Panel**.

2. Navigate to:

   ```text
   Network and Internet > Network and Sharing Center > Change adapter settings
   ```

3. Right-click the network adapter that has internet access.

4. Select **Properties**.

5. Open the **Sharing** tab.

6. Check:

   ```text
   Allow other network users to connect through this computer's Internet connection
   ```

7. Select the adapter that will receive the shared connection.

8. Click **OK**.

The PlanktoScope display should update and show an ip address different than `192.168.4.1`.

## macOS

1. Open **System Settings**.

2. Navigate to:

   ```text
   General > Sharing
   ```

3. Select **Internet Sharing**.

4. Choose the source connection from:

   ```text
   Share your connection from:
   ```

   Examples:

   * Wi-Fi
   * Ethernet
   * Thunderbolt Bridge

5. Choose the destination interface under:

   ```text
   To computers using:
   ```

   If several Ethernet adapters are listed, check the one the PlanktoScope is plugged into. If you are not sure which one it is, check all of them.

6. Enable **Internet Sharing**.

7. Confirm the prompt.

8. Check that **Internet Sharing** is still **On**. Changing the checkboxes can turn it off.

The PlanktoScope display should update and show an ip address different than `192.168.4.1`.

### The browser cannot reach the PlanktoScope

Internet Sharing works and the PlanktoScope display shows its new ip address, but the browser shows `ERR_ADDRESS_UNREACHABLE` or the page never loads.

Since macOS Sequoia, an app needs the **Local Network** permission to reach a device on your local network. Without it, the browser cannot open the PlanktoScope interface.

1. Open **System Settings**.

2. Navigate to:

   ```text
   Privacy & Security > Local Network
   ```

3. Turn on the switch next to your browser, for example **Google Chrome**.

4. Quit the browser completely with **Cmd + Q**, then open it again. Closing the window is not enough.

5. Open the ip address shown on the PlanktoScope display again.

## Linux

On distributions with the GNOME desktop environment such as Ubuntu, Fedora, Debian

1. Open **Settings**

2. Navigate to **Network**

3. Open the **Network Options** of the adapter that will receive the shared connection

4. Navigate to **IPv4**

5. Select **Shared to other computers**

6. Press **Apply**

The PlanktoScope display should update and show an ip address different than `192.168.4.1`.

![](./linux-1.png)

![](./linux-2.png)
