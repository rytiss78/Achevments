package local.achevments.app;

import java.time.*;
import java.util.Set;

final class ReminderTime {
    // ISO weekdays, Monday at bit 0. Resolve each local date separately across DST.
    static ZonedDateTime next(ZonedDateTime now,int days,int minutes,Set<String> done,String last){
        if(days<1||days>127||minutes<0||minutes>=1440)return null;
        LocalDate today=now.toLocalDate();
        for(int i=0;i<15;i++){
            LocalDate date=today.plusDays(i);
            if((days & (1<<(date.getDayOfWeek().getValue()-1)))==0)continue;
            if(date.toString().equals(last)||done.contains(date.toString()))continue;
            ZonedDateTime target=date.atTime(minutes/60,minutes%60).atZone(now.getZone());
            if(target.toLocalDate().equals(date)&&target.isAfter(now))return target;
        }
        return null;
    }
    static boolean due(ZonedDateTime now,long expected){
        if(expected<=0)return false;
        ZonedDateTime scheduled=Instant.ofEpochMilli(expected).atZone(now.getZone());
        return now.toLocalDate().equals(scheduled.toLocalDate())&&!now.isBefore(scheduled)
            && now.isBefore(scheduled.plusHours(2));
    }
}
