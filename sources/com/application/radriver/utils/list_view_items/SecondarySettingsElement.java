package com.application.radriver.utils.list_view_items;

/* JADX INFO: loaded from: classes.dex */
public class SecondarySettingsElement implements SettingsElement {
    private boolean checked;
    private int descriptionResId;
    private String fieldKey;
    private int requestKey;
    private int titleResId;

    public SecondarySettingsElement(int i, String str, int i2, int i3, boolean z) {
        this.requestKey = i;
        this.fieldKey = str;
        this.titleResId = i2;
        this.descriptionResId = i3;
        this.checked = z;
    }

    public SecondarySettingsElement(int i, String str, int i2, boolean z) {
        this(i, str, i2, 0, z);
    }

    @Override // com.application.radriver.utils.list_view_items.SettingsElement
    public int getTitleResId() {
        return this.titleResId;
    }

    @Override // com.application.radriver.utils.list_view_items.SettingsElement
    public int getDescriptionResId() {
        return this.descriptionResId;
    }

    @Override // com.application.radriver.utils.list_view_items.SettingsElement
    public boolean isChecked() {
        return this.checked;
    }

    @Override // com.application.radriver.utils.list_view_items.SettingsElement
    public int getRequestKey() {
        return this.requestKey;
    }

    @Override // com.application.radriver.utils.list_view_items.SettingsElement
    public String getFieldKey() {
        return this.fieldKey;
    }
}
