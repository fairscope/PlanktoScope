/*
 * The topics of the bus: a name in _COMMAND is an order to a part of the instrument, a name in
 * _STATUS is what the part says. Their forms cannot be guessed: the light and the display have no
 * `actuator/`. A message to a topic that nobody hears is lost without a word.
 */
export const TOPICS = Object.freeze({
  // The settings, as their files were last written (backend/src/settings/settings.js)
  SOFTWARE_CONFIG: "status/software-config",
  HARDWARE_CONFIG: "status/hardware-config",
  CALIBRATION: "status/calibration",
  DEVICE_STATE: "status/state",

  MACHINE_STATUS: "status/machine",
  FIRST_START_STATUS: "status/first-start",
  NEW_NAME: "status/new-name",
  STORAGE_STATUS: "status/storage",
  // The Ethernet port (lib/machine/network/connectivity.js)
  WIRED_STATUS: "status/network/wired",
  // Whether the instrument turns itself off once what is under way is over
  // (backend/src/machine/when-done-api.js)
  WHEN_DONE_STATUS: "status/when-done",
  UPDATE_STATUS: "software-updater/status",
  UPDATE_AVAILABLE: "software-updater/update-available",
  REMOTE_HELP_STATUS: "status/remote-help",

  LIGHT_COMMAND: "light",
  LIGHT_STATUS: "status/light",
  // The seconds that the lamp has just been on, then all those since it was new
  LAMP_TIME_ADD: "led-operating-time",
  LAMP_TIME: "status/led-operating-time",
  DISPLAY_COMMAND: "display",
  FOCUS_COMMAND: "actuator/focus",
  FOCUS_STATUS: "status/focus",
  PUMP_COMMAND: "actuator/pump",
  PUMP_STATUS: "status/pump",
  BUBBLER_COMMAND: "actuator/bubbler",
  BUBBLER_STATUS: "status/bubbler",

  IMAGER_COMMAND: "imager/image",
  IMAGER_CONFIG: "imager/image/update_config",
  IMAGER_STATUS: "status/imager",
  // What the camera sees, asked by who sets the focus (controller/imager/view.py)
  VIEW: "imager/view",
  // How sharp it is, a few times a second while somebody focuses by hand
  // (backend/src/instrument/sharpness.js)
  SHARPNESS: "status/sharpness",
  CAMERA_CALIBRATION_STATUS: "status/camera-calibration",
  // The gains that the imager has found, then those that the instrument keeps
  WHITE_BALANCE_WRITE: "config/white-balance/write",
  WHITE_BALANCE: "status/white-balance",

  // The imager looks at the sample, for the verification that the backend leads
  // (backend/src/acquisition/verification-api.js)
  SAMPLE_CHECK_STATUS: "status/sample-check",
  VERIFICATION_STATUS: "status/verification",

  SEGMENTER_COMMAND: "segmenter/segment",
  SEGMENTER_STATUS: "status/segmenter",
  // { running }: kept, for a backend that has started again
  SEGMENTER_RUNNING: "status/segmenter/running",
  // One message for each object, not kept
  SEGMENTER_OBJECT: "status/segmenter/object_id",
  SEGMENTER_METRIC: "status/segmenter/metric",
  SEGMENTER_NAME: "status/segmenter/name",
  // After each image: { path, images, objects, pictures }
  SEGMENTER_FOUND: "status/segmenter/found",
  QUEUE_STATUS: "status/segmentation/queue",

  // How far the package of ePlankton has come to this instrument (backend/src/eplankton/install.js),
  // what it offers here (…/offers.js) and what it is doing (…/works.js). Nothing is there while
  // ePlankton has no server.
  PROGRAM_STATUS: "status/eplankton/program",
  PACKAGE_STATUS: "status/eplankton/package",
  WORKS_STATUS: "status/eplankton/works",
})
