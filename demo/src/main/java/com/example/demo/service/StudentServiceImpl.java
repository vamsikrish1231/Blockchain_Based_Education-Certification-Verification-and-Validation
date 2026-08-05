package com.example.demo.service;

import com.example.demo.entity.Student;
import com.example.demo.repository.StudentRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class StudentServiceImpl implements StudentService {

    private final StudentRepository repo;

    public StudentServiceImpl(StudentRepository repo) {
        this.repo = repo;
    }

    @Override
    public Student register(Student student) {
        if (repo.findByEmailId(student.getEmailId()) != null)
            throw new RuntimeException("Email already registered!");

        if (repo.findByStudentId(student.getStudentId()) != null)
            throw new RuntimeException("Student ID already exists!");

        return repo.save(student);
    }

    @Override
    public Student login(String email, String password) {
        Student student = repo.findByEmailId(email);

        if (student == null || !student.getPassword().equals(password))
            throw new RuntimeException("Invalid email or password!");

        return student;
    }

    @Override
    public List<Student> getAllStudents() {
        return repo.findAll();
    }

    @Override
    public Student getStudentById(Long id) {
        return repo.findById(id)
                .orElseThrow(() -> new RuntimeException("Student not found"));
    }

    @Override
    public Student updateStudent(Long id, Student updated) {
        Student existing = getStudentById(id);

        existing.setFullName(updated.getFullName());
        existing.setStudentId(updated.getStudentId());
        existing.setEmailId(updated.getEmailId());
        existing.setPassword(updated.getPassword());

        return repo.save(existing);
    }

    @Override
    public void deleteStudent(Long id) {
        repo.deleteById(id);
    }
}
