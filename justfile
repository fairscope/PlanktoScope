default: base setup

base: install-uv install-node
    sudo apt install -y git

update:
    git checkout main
    git pull
    git submodule update --init
    just

setup:
    just --justfile lib/justfile           setup
    just --justfile node-red/justfile      setup
    just --justfile controller/justfile    setup
    just --justfile segmenter/justfile     setup
    just --justfile reporter/justfile      setup
    just --justfile os/justfile            setup
    just --justfile backend/justfile       setup
    just --justfile frontend/justfile      setup

setup-dev:
    npm install --force
    just --justfile lib/justfile           setup-dev
    just --justfile node-red/justfile      setup-dev
    just --justfile controller/justfile    setup-dev
    just --justfile segmenter/justfile     setup-dev
    just --justfile reporter/justfile      setup-dev
    just --justfile os/justfile            setup-dev
    just --justfile backend/justfile       setup-dev
    just --justfile frontend/justfile      setup-dev
    ./os/developer-mode/install-actionlint.sh
    ./os/developer-mode/install-config-file-validator.sh

format:
    npx eslint --fix .
    find . -type f -name 'justfile' -exec just --fmt --unstable --justfile {} ';'

test:
    npx eslint .
    find . -type f -name 'justfile' -exec just --fmt --check --unstable --justfile {} ';'
    just --justfile lib/justfile           test
    just --justfile node-red/justfile      test
    just --justfile controller/justfile    test
    just --justfile segmenter/justfile     test
    just --justfile reporter/justfile      test
    just --justfile os/justfile            test
    just --justfile backend/justfile       test
    just --justfile frontend/justfile      test
    actionlint --shellcheck="" # TODO: Enable shelcheck for actionlint

developer-mode: setup-dev
    ./os/developer-mode/setup.js
    sudo apt install -y build-essential
    # Install some tools for a nicer command-line experience over ssh
    sudo apt install -y vim byobu git curl tmux lsof ripgrep
    # Install some tools for dealing with captive portals
    sudo apt install -y w3m lynx
    # Install some tools for troubleshooting networking stuff
    sudo apt install -y net-tools bind9-dnsutils netcat-openbsd nmap avahi-utils
    ./os/developer-mode/install-github-cli.sh
    ./os/developer-mode/configure.js

reset: base setup
    rm /home/pi/PlanktoScope/config.json
    rm /home/pi/PlanktoScope/hardware.json
    rm /home/pi/PlanktoScope/calibration.json
    sudo reboot

install-uv:
    wget https://github.com/astral-sh/uv/releases/download/0.13.6/uv-aarch64-unknown-linux-gnu.tar.gz -P /tmp
    cd /tmp && tar -xf uv-aarch64-unknown-linux-gnu.tar.gz
    # cp: cannot create regular file '/usr/local/bin/uv': Text file busy
    sudo rm -f /usr/local/bin/uv /usr/local/bin/uvx
    sudo cp /tmp/uv-aarch64-unknown-linux-gnu/uv /usr/local/bin/
    sudo cp /tmp/uv-aarch64-unknown-linux-gnu/uvx /usr/local/bin/

install-node:
    # https://github.com/nodesource/distributions/wiki/Repository-Manual-Installation
    curl -fsSL https://deb.nodesource.com/gpgkey/nodesource-repo.gpg.key | sudo gpg --yes --dearmor -o /etc/apt/keyrings/nodesource.gpg
    echo "deb [signed-by=/etc/apt/keyrings/nodesource.gpg] https://deb.nodesource.com/node_24.x nodistro main" | sudo tee /etc/apt/sources.list.d/nodesource.list
    sudo apt update
    sudo apt install -y nodejs
    npm config set prefix /usr/local
    sudo npm config set prefix /usr/local

# We run setup and setup-dev twice to ensure it is idempotent

# TODO: Run developer-mode (twice)
ci: check-secrets base setup setup-dev test format setup setup-dev

# Fail if a private key is committed
check-secrets:
    #!/usr/bin/env bash
    status=0
    git grep --recurse-submodules -nIE -e 'PRIVATE KEY-{5}' -- ':!*.min.js' || status=$?
    # git grep exits 1 when nothing matches, 0 on a match, >1 on error
    test "$status" -eq 1
