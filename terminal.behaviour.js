window.AMBR0WL_TERMINAL_BEHAVIOUR = {
  "version": "0.4.0",
  "prompt": "ambr0wl:~# ",
  "signature": [
    " ,_,",
    "(O,O)",
    "(   )",
    "=\"=\"="
  ],
  "manifest": [
    {
      "text": "Stop dreaming",
      "after": 0.32
    },
    {
      "text": "Start doing",
      "after": 0.72
    },
    {
      "text": "Learn from anything",
      "after": 0.32
    },
    {
      "text": "Copy nothing",
      "after": 0.72
    },
    {
      "text": "Learn from everyone",
      "after": 0.32
    },
    {
      "text": "Copy no one",
      "after": 0.0
    }
  ],
  "timeline": {
    "bootCursor": 2.0,
    "commandChar": 0.085,
    "commandJitter": 0.025,
    "spinner": 1.0,
    "afterSpinner": 0.25,
    "signatureLine": 0.16,
    "afterOwl": 0.65,
    "manifestChar": 0.045,
    "manifestJitter": 0.015,
    "thinking": 1.5,
    "workflowChar": 0.065,
    "workflowJitter": 0.02,
    "workflowLine": 0.75,
    "workflowHold": 1.4,
    "clear": 0.55,
    "betweenItems": 0.7,
    "singleHold": 1.4,
    "singleEraseChar": 0.035
  },
  "items": [
    {
      "type": "workflow",
      "commands": [
        "git pull",
        "git add .",
        "git commit -m \"start doing\"",
        "git push"
      ]
    },
    {
      "type": "workflow",
      "commands": [
        "terraform init",
        "terraform plan"
      ]
    },
    {
      "type": "workflow",
      "commands": [
        "docker pull alpine:latest",
        "docker run --rm -it alpine sh"
      ]
    },
    {
      "type": "workflow",
      "commands": [
        "ufw status",
        "journalctl -xe"
      ]
    },
    {
      "type": "single",
      "commands": [
        "ssh",
        "htop",
        "tcpdump -i any",
        "nmap -sV localhost"
      ]
    }
  ]
};
