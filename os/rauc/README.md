# RAUC

[RAUC](https://rauc.readthedocs.io/en/latest/) is the software we use to handle software updates on the PlanktoScope.

We have an A/B partitioning setup see [os/image](../image) for which RAUC is aware of.

A bundle can be installed to either slot. So please consider:

- Files on `FIRMWARE_A` and `FIRMWARE_B` should be strictly identical.
- Files on `ROOT_A` and `ROOT_B` should be strictly identical.
- A bundle must work for any slot

## Install a bundle

```sh
rauc install PlanktoScope-update-xxx-xx-xx.raucb
```

This will install the update on the slot that is not the booted one. See `rauc status`.

## Signing

Bundles are signed with a private key that is **never** stored in this repository.
Instruments verify bundles against the certificate in [planktoscope-rauc-cert.pem](./planktoscope-rauc-cert.pem), installed at `/etc/rauc/cert.pem`.

`pkos create-bundle` reads the key from the `RAUC_KEY` environment variable, which is either a file path or a PKCS#11 URI (hardware token such as a YubiKey).
`RAUC_CERT` optionally overrides the certificate path.

```sh
sudo RAUC_KEY=/path/outside/repo/planktoscope-rauc-key.pem ./pkos.js create-bundle /dev/$device A $version
# or with a hardware token
sudo RAUC_PKCS11_MODULE=/usr/lib/aarch64-linux-gnu/opensc-pkcs11.so RAUC_KEY='pkcs11:token=...;object=...' ./pkos.js create-bundle /dev/$device A $version
```

The key was previously committed to this repository and must be considered compromised.
See issue [#811](https://github.com/fairscope/PlanktoScope/issues/811) for the overall security effort.

### Key rotation

1. Generate the new key pair offline, outside the repository (ideally on a hardware token).
2. Replace `planktoscope-rauc-cert.pem` with the new certificate, so new images and root filesystems trust only the new key.
3. Build the transition bundle from that system and sign it with the **old** key, which is the only one deployed instruments accept. The previous certificate is kept as [planktoscope-rauc-cert-2026-05.pem](./planktoscope-rauc-cert-2026-05.pem):

   ```sh
   sudo RAUC_KEY=/path/to/old-key.pem RAUC_CERT=../rauc/planktoscope-rauc-cert-2026-05.pem ./pkos.js create-bundle /dev/$device A $version
   ```

   `pkos` checks that the key matches the certificate before copying partitions.

4. Sign every later bundle with the new key only.

`just ci` fails if a private key is committed (`just check-secrets`).
