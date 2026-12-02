/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package model;

public class Booking {
    private String bookingId;
    private String studentId;
    private String facilityId;
    private String date;
    private int startHour;
    private int endHour;
    private String status;

    public Booking(String bookingId, String studentId, String facilityId,
                   String date, int startHour, int endHour, String status) {
        this.bookingId = bookingId;
        this.studentId = studentId;
        this.facilityId = facilityId;
        this.date = date;
        this.startHour = startHour;
        this.endHour = endHour;
        this.status = status;
    }

    public String getBookingId() { return bookingId; }
    public String getStudentId() { return studentId; }
    public String getFacilityId() { return facilityId; }
    public String getDate() { return date; }
    public int getStartHour() { return startHour; }
    public int getEndHour() { return endHour; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String toCsvRow() {
        return String.join(",", bookingId, studentId, facilityId, date,
                String.valueOf(startHour), String.valueOf(endHour), status);
    }

    public String toJson() {
        return String.format(
            "{\"bookingId\":\"%s\",\"studentId\":\"%s\",\"facilityId\":\"%s\",\"date\":\"%s\",\"startHour\":%d,\"endHour\":%d,\"status\":\"%s\"}",
            bookingId, studentId, facilityId, date, startHour, endHour, status
        );
    }
}