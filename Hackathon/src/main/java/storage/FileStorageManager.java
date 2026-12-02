/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package storage;

import java.io.*;
import java.util.*;
import model.*;

// [Week 10] File I/O Persistence Manager using BufferedReader & BufferedWriter
public class FileStorageManager {
    private static final String DATA_DIR = "data";
    private static final String FACILITY_FILE = DATA_DIR + "/facilities.csv";
    private static final String BOOKING_FILE = DATA_DIR + "/bookings.csv";
    private static final String STUDENT_FILE = DATA_DIR + "/students.csv";

    public FileStorageManager() {
        File dir = new File(DATA_DIR);
        if (!dir.exists()) {
            dir.mkdirs(); // Auto-create 'data' folder if missing
        }
    }

    // 1. Save & Load Facilities (Polymorphic CSV serialization)
    public void saveFacilities(Collection<Facility> facilities) {
        try (BufferedWriter writer = new BufferedWriter(new FileWriter(FACILITY_FILE))) {
            for (Facility f : facilities) {
                writer.write(f.toCsvRow());
                writer.newLine();
            }
        } catch (IOException e) {
            System.err.println("Error saving facilities: " + e.getMessage());
        }
    }

    public Map<String, Facility> loadFacilities() {
        Map<String, Facility> map = new HashMap<>();
        File file = new File(FACILITY_FILE);
        if (!file.exists()) return map;

        try (BufferedReader reader = new BufferedReader(new FileReader(file))) {
            String line;
            while ((line = reader.readLine()) != null) {
                String[] parts = line.split(",");
                if (parts.length < 4) continue;

                String type = parts[0];
                String id = parts[1];
                String name = parts[2];
                int cap = Integer.parseInt(parts[3]);

                // Polymorphism: instantiate exact subclass based on saved type
                Facility f;
                if (type.equals("SPORTS_COURT")) {
                    f = new SportsCourt(id, name, cap);
                } else if (type.equals("LAB_EQUIPMENT")) {
                    f = new LabEquipment(id, name, cap);
                } else {
                    f = new DiscussionRoom(id, name, cap);
                }
                map.put(id, f);
            }
        } catch (IOException e) {
            System.err.println("Error loading facilities: " + e.getMessage());
        }
        return map;
    }

    // 2. Save & Load Bookings
    public void saveBookings(List<Booking> bookings) {
        try (BufferedWriter writer = new BufferedWriter(new FileWriter(BOOKING_FILE))) {
            for (Booking b : bookings) {
                writer.write(b.toCsvRow());
                writer.newLine();
            }
        } catch (IOException e) {
            System.err.println("Error saving bookings: " + e.getMessage());
        }
    }

    public List<Booking> loadBookings() {
        List<Booking> list = new ArrayList<>();
        File file = new File(BOOKING_FILE);
        if (!file.exists()) return list;

        try (BufferedReader reader = new BufferedReader(new FileReader(file))) {
            String line;
            while ((line = reader.readLine()) != null) {
                String[] p = line.split(",");
                if (p.length < 7) continue;
                list.add(new Booking(p[0], p[1], p[2], p[3],
                        Integer.parseInt(p[4]), Integer.parseInt(p[5]), p[6]));
            }
        } catch (IOException e) {
            System.err.println("Error loading bookings: " + e.getMessage());
        }
        return list;
    }

    // 3. Save & Load Students (Persists credit score penalties)
    public void saveStudents(Collection<Student> students) {
        try (BufferedWriter writer = new BufferedWriter(new FileWriter(STUDENT_FILE))) {
            for (Student s : students) {
                writer.write(s.toCsvRow());
                writer.newLine();
            }
        } catch (IOException e) {
            System.err.println("Error saving students: " + e.getMessage());
        }
    }

    public Map<String, Student> loadStudents() {
        Map<String, Student> map = new HashMap<>();
        File file = new File(STUDENT_FILE);
        if (!file.exists()) return map;

        try (BufferedReader reader = new BufferedReader(new FileReader(file))) {
            String line;
            while ((line = reader.readLine()) != null) {
                String[] p = line.split(",");
                if (p.length < 3) continue;
                map.put(p[0], new Student(p[0], p[1], Integer.parseInt(p[2])));
            }
        } catch (IOException e) {
            System.err.println("Error loading students: " + e.getMessage());
        }
        return map;
    }
} 