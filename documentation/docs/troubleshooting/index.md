# Troubleshooting

Find your problem below. If it is not listed, or the steps do not help, [ask for help](#ask-for-help).

## Connection

### I do not see the PlanktoScope Wi-Fi

- Wait two minutes after the PlanktoScope starts: its Wi-Fi does not appear at once.
- Come closer. The Wi-Fi uses the 5 GHz band, which has a shorter range than 2.4 GHz.
- Check that your device has 5 GHz Wi-Fi. A device that only has 2.4 GHz does not see this network: connect by cable instead, as described in [Connect to your PlanktoScope](../operation/connect.md).

### No internet on my computer while it is cabled to the PlanktoScope

If your computer is connected to the PlanktoScope by cable and to the internet by Wi-Fi, it may send its internet traffic to the cable. Either share your computer's connection with the PlanktoScope, as described in [Cable to your computer](../operation/connect.md#cable-to-your-computer), or tell your computer to use the cable only for the devices on it.

For example, on Fedora and Ubuntu, the setting is called "Use this connection only for resources on its network", in the IPv4 and IPv6 tabs of the Ethernet adapter options.

## The dashboard does not respond, or the preview stays black

1. Reload the page in your web browser.
2. Restart the PlanktoScope: open the menu with the name of your PlanktoScope (top right) and choose **Reboot**. Wait two minutes and open the dashboard again.
3. If the problem comes back, [ask for help](#ask-for-help).

## The storage is full

The **Storage** card of the home page turns red above 90%. [Copy your data](../operation/your-data.md#copy-your-data-to-your-computer) to your computer, then delete the acquisitions you no longer need from the **Segmentation** page. A deletion cannot be undone.

## Ask for help

Ask on the [PlanktoScope Slack](https://www.planktoscope.org/join), in the `#3-start-testing` channel, or in the [Help/Support forum](https://github.com/fairscope/PlanktoScope/discussions/categories/help-support) on GitHub. Say:

- which PlanktoScope you have (v3.0, v2.6, other);
- the software version, from the **Software Version** card of the home page;
- what you did, what you expected, and what happened instead, with a screenshot if you can.
