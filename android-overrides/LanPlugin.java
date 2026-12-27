package com.eclipeage.perangpatung;

import android.content.Intent;
import android.net.Uri;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.NetworkInterface;
import java.util.Collections;
import org.java_websocket.WebSocket;
import org.java_websocket.handshake.ClientHandshake;
import org.java_websocket.server.WebSocketServer;

// Server WebSocket kecil untuk mabar LAN: meneruskan pesan di antara dua pemain.
@CapacitorPlugin(name = "Lan")
public class LanPlugin extends Plugin {
    private static final int PORT = 8765;
    private WebSocketServer server;

    @PluginMethod
    public void start(final PluginCall call) {
        shutdown();
        server = new WebSocketServer(new InetSocketAddress(PORT)) {
            private boolean answered;

            @Override public void onStart() {
                answered = true;
                JSObject r = new JSObject();
                r.put("ip", addresses());
                r.put("port", PORT);
                call.resolve(r);
            }
            @Override public void onOpen(WebSocket c, ClientHandshake h) {
                if (getConnections().size() > 2) c.close();
            }
            @Override public void onMessage(WebSocket from, String msg) {
                for (WebSocket c : getConnections()) if (c != from && c.isOpen()) c.send(msg);
            }
            @Override public void onClose(WebSocket from, int code, String reason, boolean remote) {
                if (code == 1000 || code == 1001 || code == 1006) {
                    for (WebSocket c : getConnections()) if (c != from && c.isOpen()) c.send("{\"t\":\"bye\"}");
                }
            }
            @Override public void onError(WebSocket c, Exception e) {
                if (c == null && !answered) {
                    answered = true;
                    call.reject("Server gagal dibuka: " + e.getMessage());
                }
            }
        };
        server.setReuseAddr(true);
        server.start();
    }

    // Membuka link di aplikasi luar (YouTube / browser).
    @PluginMethod
    public void open(PluginCall call) {
        String url = call.getString("url", "");
        if (!url.startsWith("https://")) {
            call.reject("Link tidak valid");
            return;
        }
        try {
            getActivity().startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
            call.resolve();
        } catch (Exception e) {
            call.reject("Tidak ada aplikasi untuk membuka link");
        }
    }

    @PluginMethod
    public void stop(PluginCall call) {
        shutdown();
        call.resolve();
    }

    private void shutdown() {
        if (server == null) return;
        try { server.stop(500); } catch (InterruptedException ignored) { }
        server = null;
    }

    @Override
    protected void handleOnDestroy() {
        shutdown();
    }

    // Alamat IPv4 lokal; antarmuka Wi-Fi / hotspot ditaruh paling depan.
    private String addresses() {
        String wifi = "", other = "";
        try {
            for (NetworkInterface n : Collections.list(NetworkInterface.getNetworkInterfaces())) {
                for (InetAddress a : Collections.list(n.getInetAddresses())) {
                    if (!(a instanceof Inet4Address) || !a.isSiteLocalAddress()) continue;
                    String name = n.getName();
                    if (name.startsWith("wlan") || name.startsWith("ap") || name.startsWith("swlan")) wifi += a.getHostAddress() + " ";
                    else other += a.getHostAddress() + " ";
                }
            }
        } catch (Exception ignored) { }
        return (wifi.isEmpty() ? other : wifi).trim();
    }
}
