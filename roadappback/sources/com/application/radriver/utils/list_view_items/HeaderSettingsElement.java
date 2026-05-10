package com.application.radriver.utils.list_view_items;

/* JADX INFO: loaded from: classes.dex */
public class HeaderSettingsElement implements SettingsElement {
    private int titleResId;

    @Override // com.application.radriver.utils.list_view_items.SettingsElement
    public int getDescriptionResId() {
        return 0;
    }

    @Override // com.application.radriver.utils.list_view_items.SettingsElement
    public String getFieldKey() {
        return null;
    }

    @Override // com.application.radriver.utils.list_view_items.SettingsElement
    public int getRequestKey() {
        return 0;
    }

    @Override // com.application.radriver.utils.list_view_items.SettingsElement
    public boolean isChecked() {
        return false;
    }

    public HeaderSettingsElement(int i) {
        this.titleResId = i;
    }

    @Override // com.application.radriver.utils.list_view_items.SettingsElement
    public int getTitleResId() {
        return this.titleResId;
    }
}
