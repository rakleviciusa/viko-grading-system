package com.viko.demo.controllers;

import com.viko.demo.dto.GradeDTO;
import com.viko.demo.models.Grade;
import com.viko.demo.models.Subject;
import com.viko.demo.models.UserEntity;
import com.viko.demo.repository.GradeRepository;
import com.viko.demo.repository.SubjectRepository;
import com.viko.demo.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/grades")
public class GradeController {

    @Autowired
    private GradeRepository gradeRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private SubjectRepository subjectRepository;

    @PostMapping
    public ResponseEntity<String> createGrade(@RequestBody GradeDTO gradeDTO) {
        UserEntity student = userRepository.findById(gradeDTO.getStudentId().intValue()).orElse(null);
        if (student == null) {
            return new ResponseEntity<>("Student not found", HttpStatus.BAD_REQUEST);
        }

        Subject subject = subjectRepository.findById(gradeDTO.getSubjectId()).orElse(null);
        if (subject == null) {
            return new ResponseEntity<>("Subject not found", HttpStatus.BAD_REQUEST);
        }

        UserEntity teacher = userRepository.findById(gradeDTO.getTeacherId().intValue()).orElse(null);
        if (teacher == null) {
            return new ResponseEntity<>("Teacher not found", HttpStatus.BAD_REQUEST);
        }

        if (gradeDTO.getScore() < 1 || gradeDTO.getScore() > 10) {
            return new ResponseEntity<>("Score must be between 1 and 10", HttpStatus.BAD_REQUEST);
        }

        Grade grade = new Grade();
        grade.setStudent(student);
        grade.setSubject(subject);
        grade.setTeacher(teacher);
        grade.setScore(gradeDTO.getScore());
        grade.setDate(LocalDate.now());

        gradeRepository.save(grade);
        return new ResponseEntity<>("Grade assigned successfully", HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<Grade>> getAllGrades() {
        List<Grade> grades = gradeRepository.findAll();
        return new ResponseEntity<>(grades, HttpStatus.OK);
    }

    @GetMapping("/student/{studentId}")
    public ResponseEntity<List<Grade>> getGradesByStudent(@PathVariable Long studentId) {
        List<Grade> grades = gradeRepository.findByStudentId(studentId);
        return new ResponseEntity<>(grades, HttpStatus.OK);
    }

    @GetMapping("/subject/{subjectId}")
    public ResponseEntity<List<Grade>> getGradesBySubject(@PathVariable Long subjectId) {
        List<Grade> grades = gradeRepository.findBySubjectId(subjectId);
        return new ResponseEntity<>(grades, HttpStatus.OK);
    }

    @GetMapping("/teacher/{teacherId}")
    public ResponseEntity<List<Grade>> getGradesByTeacher(@PathVariable Long teacherId) {
        List<Grade> grades = gradeRepository.findByTeacherId(teacherId);
        return new ResponseEntity<>(grades, HttpStatus.OK);
    }

    @GetMapping("/student/{studentId}/subject/{subjectId}")
    public ResponseEntity<List<Grade>> getStudentGradesInSubject(
            @PathVariable Long studentId,
            @PathVariable Long subjectId) {
        List<Grade> grades = gradeRepository.findByStudentIdAndSubjectId(studentId, subjectId);
        return new ResponseEntity<>(grades, HttpStatus.OK);
    }

    @PutMapping("/{id}")
    public ResponseEntity<String> updateGrade(@PathVariable Long id, @RequestBody GradeDTO gradeDTO) {
        Grade grade = gradeRepository.findById(id).orElse(null);

        if (grade == null) {
            return new ResponseEntity<>("Grade not found", HttpStatus.NOT_FOUND);
        }

        if (gradeDTO.getScore() < 1 || gradeDTO.getScore() > 10) {
            return new ResponseEntity<>("Score must be between 1 and 10", HttpStatus.BAD_REQUEST);
        }

        grade.setScore(gradeDTO.getScore());
        gradeRepository.save(grade);

        return new ResponseEntity<>("Grade updated successfully", HttpStatus.OK);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteGrade(@PathVariable Long id) {
        if (!gradeRepository.existsById(id)) {
            return new ResponseEntity<>("Grade not found", HttpStatus.NOT_FOUND);
        }

        gradeRepository.deleteById(id);
        return new ResponseEntity<>("Grade deleted successfully", HttpStatus.OK);
    }
}