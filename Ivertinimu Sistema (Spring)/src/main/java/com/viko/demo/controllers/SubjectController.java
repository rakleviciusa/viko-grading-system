package com.viko.demo.controllers;

import com.viko.demo.dto.SubjectDTO;
import com.viko.demo.models.Subject;
import com.viko.demo.models.UserEntity;
import com.viko.demo.repository.SubjectRepository;
import com.viko.demo.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/subjects")
public class SubjectController {

    @Autowired
    private SubjectRepository subjectRepository;

    @Autowired
    private UserRepository userRepository;

    @PostMapping
    public ResponseEntity<String> createSubject(@RequestBody SubjectDTO subjectDTO) {
        Subject subject = new Subject();
        subject.setName(subjectDTO.getName());
        subject.setDescription(subjectDTO.getDescription());

        subjectRepository.save(subject);
        return new ResponseEntity<>("Subject created successfully", HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<Subject>> getAllSubjects() {
        List<Subject> subjects = subjectRepository.findAll();
        return new ResponseEntity<>(subjects, HttpStatus.OK);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getSubjectById(@PathVariable Long id) {
        Subject subject = subjectRepository.findById(id).orElse(null);

        if (subject == null) {
            return new ResponseEntity<>("Subject not found", HttpStatus.NOT_FOUND);
        }

        return new ResponseEntity<>(subject, HttpStatus.OK);
    }

    @PutMapping("/{id}")
    public ResponseEntity<String> updateSubject(@PathVariable Long id, @RequestBody SubjectDTO subjectDTO) {
        Subject subject = subjectRepository.findById(id).orElse(null);

        if (subject == null) {
            return new ResponseEntity<>("Subject not found", HttpStatus.NOT_FOUND);
        }

        subject.setName(subjectDTO.getName());
        subject.setDescription(subjectDTO.getDescription());
        subjectRepository.save(subject);

        return new ResponseEntity<>("Subject updated successfully", HttpStatus.OK);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteSubject(@PathVariable Long id) {
        if (!subjectRepository.existsById(id)) {
            return new ResponseEntity<>("Subject not found", HttpStatus.NOT_FOUND);
        }

        subjectRepository.deleteById(id);
        return new ResponseEntity<>("Subject deleted successfully", HttpStatus.OK);
    }

    @PostMapping("/{subjectId}/teachers/{teacherId}")
    public ResponseEntity<String> addTeacherToSubject(@PathVariable Long subjectId, @PathVariable Long teacherId) {
        Subject subject = subjectRepository.findById(subjectId).orElse(null);
        UserEntity teacher = userRepository.findById(teacherId.intValue()).orElse(null);

        if (subject == null) {
            return new ResponseEntity<>("Subject not found", HttpStatus.NOT_FOUND);
        }
        if (teacher == null) {
            return new ResponseEntity<>("Teacher not found", HttpStatus.NOT_FOUND);
        }

        if (!subject.getTeachers().contains(teacher)) {
            subject.getTeachers().add(teacher);
            subjectRepository.save(subject);
        }

        return new ResponseEntity<>("Teacher assigned to subject successfully", HttpStatus.OK);
    }

    @DeleteMapping("/{subjectId}/teachers/{teacherId}")
    public ResponseEntity<String> removeTeacherFromSubject(@PathVariable Long subjectId, @PathVariable Long teacherId) {
        Subject subject = subjectRepository.findById(subjectId).orElse(null);

        if (subject == null) {
            return new ResponseEntity<>("Subject not found", HttpStatus.NOT_FOUND);
        }

        subject.getTeachers().removeIf(teacher -> teacher.getId().equals(teacherId));
        subjectRepository.save(subject);

        return new ResponseEntity<>("Teacher removed from subject successfully", HttpStatus.OK);
    }

    @GetMapping("/{subjectId}/teachers")
    public ResponseEntity<?> getTeachersForSubject(@PathVariable Long subjectId) {
        Subject subject = subjectRepository.findById(subjectId).orElse(null);

        if (subject == null) {
            return new ResponseEntity<>("Subject not found", HttpStatus.NOT_FOUND);
        }

        return new ResponseEntity<>(subject.getTeachers(), HttpStatus.OK);
    }

    @GetMapping("/teacher/{teacherId}")
    public ResponseEntity<List<Subject>> getSubjectsForTeacher(@PathVariable Long teacherId) {
        List<Subject> subjects = subjectRepository.findByTeacherId(teacherId);
        return new ResponseEntity<>(subjects, HttpStatus.OK);
    }
}