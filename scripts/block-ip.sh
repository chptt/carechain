#!/usr/bin/env bash
set -euo pipefail

# Example IP blocking script (Linux)
# IMPORTANT: Perform legal, compliance, and operational checks before enabling auto-blocking.
# - Verify jurisdiction, policies, and incident response playbooks
# - Use temporary blocks with review windows
# - Maintain allowlists (e.g., health checks, partners, office IPs)
# - Prefer staged rollout: log-only → shadow-mode → block with human-in-the-loop

IP="${1:-}"
ACTION="${2:-block}"  # block|unblock

if [[ -z "$IP" ]]; then
  echo "Usage: $0 <ip> [block|unblock]" >&2
  exit 1
fi

echo "[INFO] Action: $ACTION for IP: $IP"

# Choose firewall backend (iptables or nftables). Uncomment one.

## IPTABLES (legacy but common)
if [[ "$ACTION" == "block" ]]; then
  # Drop all incoming traffic from IP
  sudo iptables -I INPUT -s "$IP" -j DROP
  # Optionally drop forwarded traffic
  # sudo iptables -I FORWARD -s "$IP" -j DROP
elif [[ "$ACTION" == "unblock" ]]; then
  sudo iptables -D INPUT -s "$IP" -j DROP || true
  # sudo iptables -D FORWARD -s "$IP" -j DROP || true
else
  echo "Unknown action: $ACTION" >&2; exit 2
fi

## NFTABLES (modern systems)
# sudo nft add rule inet filter input ip saddr $IP drop
# sudo nft delete rule inet filter input handle <handle>

echo "[INFO] Firewall rule updated. Persist rules as required by your OS."

# Nginx application-layer block (example):
# Add in a server{} block and reload Nginx
#
#   geo $blocked_ip {
#     default 0;
#     $IP 1;
#   }
#   map $blocked_ip $deny {
#     1 1;
#     0 0;
#   }
#   server {
#     if ($deny) { return 403; }
#     ...
#   }
#
# Reload: sudo nginx -t && sudo systemctl reload nginx

echo "[INFO] Consider temporary blocks (e.g., 24h) and periodic review."