package com.example.demo.service;

import com.example.demo.entity.Student;
import java.util.List;

public interface StudentService {

    Student register(Student student);

    Student login(String email, String password);

    List<Student> getAllStudents();

    Student getStudentById(Long id);

    Student updateStudent(Long id, Student updatedStudent);

    void deleteStudent(Long id);
}
