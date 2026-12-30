package local.achevments.app;
import java.time.*;
import java.util.*;

public final class ReminderTimeTest {
    public static void main(String[] args){
        ZoneId zone=ZoneId.of("Europe/Vilnius");
        ZonedDateTime now=ZonedDateTime.of(2026,3,28,21,0,0,0,zone);
        Set<String> done=new HashSet<>();
        assert ReminderTime.next(now,0,300,done,"")==null;
        ZonedDateTime sun=ReminderTime.next(now,64,210,done,"");
        assert sun.getHour()==4 && sun.getMinute()==30;
        assert ReminderTime.next(now,1,600,done,"").getDayOfWeek()==DayOfWeek.MONDAY;
        assert ReminderTime.next(now,127,1200,done,"").getDayOfMonth()==29;
        assert ReminderTime.next(now,127,1320,done,"").getDayOfMonth()==28;
        done.add("2026-03-28");
        assert ReminderTime.next(now,127,1320,done,"").getDayOfMonth()==29;
        assert ReminderTime.next(now,127,1320,done,"2026-03-29").getDayOfMonth()==30;
        assert ReminderTime.due(now,now.minusMinutes(15).toInstant().toEpochMilli());
        assert !ReminderTime.due(now,now.minusHours(3).toInstant().toEpochMilli());
        assert !ReminderTime.due(now.plusHours(4),now.plusMinutes(175).toInstant().toEpochMilli());
        assert !ReminderTime.due(now,now.plusMinutes(1).toInstant().toEpochMilli());
        ZonedDateTime fall=ZonedDateTime.of(2026,10,25,3,15,0,0,zone).withLaterOffsetAtOverlap();
        assert ReminderTime.next(fall,127,210,done,"2026-10-25").getDayOfMonth()==26;
        System.out.println("Passed reminder scheduling, DST, completion, disabled and stale delivery");
    }
}
