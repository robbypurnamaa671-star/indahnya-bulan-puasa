package id.indahnyabulanpuasa.app;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Called from src/services/widget.ts after the schedule is written to Preferences. */
@CapacitorPlugin(name = "WidgetBridge")
public class WidgetBridgePlugin extends Plugin {
    @PluginMethod
    public void refresh(PluginCall call) {
        RamadanWidget.updateAll(getContext());
        call.resolve();
    }
}
