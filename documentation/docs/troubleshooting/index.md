# Troubleshooting

We don't yet have complete documentation to help you troubleshoot problems with your PlanktoScope! For now, you should [sign up](https://www.planktoscope.org/join) to join the PlanktoScope community on Slack, and ask for help in the `#3-start-testing` channel on Slack; or, if you have a GitHub account, you can start a new discussion in the PlanktoScope GitHub repository's ["Help/Support" forum](https://github.com/fairscope/PlanktoScope/discussions/categories/help-support). Below, we provide some guides for troubleshooting particular situations:

## Connection

### I do not see the PlanktoScope Wi-Fi

- Wait two minutes after the PlanktoScope starts: its Wi-Fi does not appear at once.
- Come closer. The Wi-Fi uses the 5 GHz band, which has a shorter range than 2.4 GHz.
- Check that your device has 5 GHz Wi-Fi. A device that only has 2.4 GHz does not see this network: connect by cable instead, as described in [Connect to your PlanktoScope](../operation/connect.md).

### No internet on my computer while it is cabled to the PlanktoScope

If your computer is connected to the PlanktoScope by cable and to the internet by Wi-Fi, it may send its internet traffic to the cable. Either share your computer's connection with the PlanktoScope, as described in [Cable to your computer](../operation/connect.md#cable-to-your-computer), or tell your computer to use the cable only for the devices on it.

For example, on Fedora and Ubuntu, the setting is called "Use this connection only for resources on its network", in the IPv4 and IPv6 tabs of the Ethernet adapter options.

## Error with camera or Python backend

A common (and very broad) category of problems results in an error message like `If you see this, there probably is an error either with your camera or with the python service. Please try restarting your machine.` being displayed instead of a camera preview in the Node-RED dashboard. This error message can be caused by a variety of potential failure modes such as a disconnected camera or a crash in the Python hardware controller program (which controls the PlanktoScope's camera as well as the pump, focusing motors, etc.). If you see this problem, we recommend first checking whether the Python hardware controller is responsive to button-presses in the Node-RED dashboard for moving the pump and/or the focusing stepper motors; if so, then there is likely a problem specifically with the camera hardware or the camera preview. Otherwise, it is very possible that the Python hardware controller has crashed for other reasons. Troubleshooting this situation will require you to download the Python hardware controller's error logs so that you can attach the logs with a request for help on the PlanktoScope Slack community.

To download the Python hardware controller's logs, please use your web browser to [navigate to your PlanktoScope's landing page](../operation/connect.md) and then click on the "Backend logs file manager" link:

![landing page](./images/download-hardware-controller-logs-1.png)
This will open a new tab with a file browser; please click on the "control" folder, which collects the log files of the Python hardware controller:

![landing page](./images/download-hardware-controller-logs-2.png)
Then click on the download button in the upper-right toolbar:

![landing page](./images/download-hardware-controller-logs-3.png)
This will open a dialogue to select the archive format for downloading the logs. You can click the ".zip" button:

![landing page](./images/download-hardware-controller-logs-4.png)
This will open a file saving dialogue to download a ZIP archive of the Python hardware controller's logs. Then you can upload this as an attachment to a message on Slack or GitHub asking for help with troubleshooting your problem.
