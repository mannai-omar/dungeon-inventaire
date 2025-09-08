package tn.dungeon.inventaire.equipment.storagebay;

public enum RaidLevel {
    RAID_0,
    RAID_1,
    RAID_5,
    RAID_6,
    RAID_10;

    /** « RAID_10 » → « RAID 10 ». */
    public String label() {
        return name().replace('_', ' ');
    }
}
